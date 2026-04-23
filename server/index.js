const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3001;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

const limiter = rateLimit({ windowMs: 60 * 1000, max: 30, message: { error: "Too many requests" } });
app.use("/api/", limiter);

// Add a route for the root URL
app.get('/', (req, res) => {
  res.send('Welcome to the ContentForge API!');
});

// ─── Helper: stream SSE ───────────────────────────────────────────────────────
function getApiError(error, fallback) {
  if (!process.env.GROQ_API_KEY) {
    return {
      status: 500,
      message: "GROQ_API_KEY is missing. Add your Groq API key to the .env file in the project root.",
    };
  }

  const apiMessage = error?.error?.message || error?.message;

  return {
    status: error?.status || 500,
    message: apiMessage || fallback,
  };
}

function sendError(res, error, fallback) {
  const apiError = getApiError(error, fallback);
  console.error(fallback, error);
  return res.status(apiError.status).json({ error: apiError.message });
}

async function streamResponse(res, messages, system) {
  if (!process.env.GROQ_API_KEY) {
    return sendError(res, null, "Streaming request failed");
  }

  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: system },
          ...messages,
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const error = await readGroqError(response);
      throw error;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;

        const data = line.slice(6).trim();
        if (!data || data === "[DONE]") continue;

        const chunk = JSON.parse(data);
        const text = chunk.choices?.[0]?.delta?.content;
        if (text) res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    const apiError = getApiError(error, "Streaming request failed");
    console.error("Streaming request failed", error);

    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: apiError.message })}\n\n`);
      res.write("data: [DONE]\n\n");
      return res.end();
    }

    return res.status(apiError.status).json({ error: apiError.message });
  }
}

async function readGroqError(response) {
  let body = {};

  try {
    body = await response.json();
  } catch {}

  const error = new Error(body?.error?.message || `Groq API request failed with HTTP ${response.status}`);
  error.status = response.status;
  error.error = body?.error;
  return error;
}

async function createChatCompletion(messages, system, maxTokens = 2000) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing. Add your Groq API key to the .env file in the project root.");
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: system },
        ...messages,
      ],
      max_tokens: maxTokens,
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    throw await readGroqError(response);
  }

  return response.json();
}

async function completeText(messages, system, maxTokens = 2000) {
  const response = await createChatCompletion(messages, system, maxTokens);
  return response.choices?.[0]?.message?.content || "";
}

// ─── Blog / Article Generation ───────────────────────────────────────────────
app.post("/api/blog/generate", async (req, res) => {
  const { topic, tone, length, audience, keywords, type } = req.body;
  const wordCount = length === "short" ? "600-800" : length === "medium" ? "1200-1500" : "2000-2500";

  const system = `You are an expert content writer and SEO specialist. Write compelling, well-structured blog posts with proper markdown formatting. Always include H2/H3 headings, bullet points where appropriate, a strong intro hook, and a clear CTA at the end.`;

  const prompt = `Write a ${type || "blog post"} about: "${topic}"

Requirements:
- Tone: ${tone || "professional"}
- Target audience: ${audience || "general readers"}
- Word count: ${wordCount} words
- Focus keywords: ${keywords || topic}
- Format with proper markdown (H2 headings, bullet lists, bold key points)
- Include: hook intro, 3-5 main sections, key takeaways, and a CTA

Make it engaging, informative, and SEO-optimized.`;

  await streamResponse(res, [{ role: "user", content: prompt }], system);
});

// ─── SEO Optimization ────────────────────────────────────────────────────────
app.post("/api/seo/analyze", async (req, res) => {
  const { content, targetKeyword, url } = req.body;

  const system = `You are an expert SEO analyst. Provide detailed, actionable SEO analysis in structured JSON format only. No extra text, pure JSON.`;

  const prompt = `Analyze this content for SEO and return ONLY a JSON object with this exact structure:
{
  "score": <number 0-100>,
  "grade": "<A/B/C/D/F>",
  "targetKeyword": "<keyword>",
  "keywordDensity": "<percentage>",
  "readabilityScore": <number>,
  "wordCount": <number>,
  "suggestions": [
    { "category": "<On-Page/Technical/Content/Links>", "priority": "<High/Medium/Low>", "issue": "<issue>", "fix": "<fix>" }
  ],
  "metaSuggestions": {
    "title": "<suggested title under 60 chars>",
    "description": "<suggested meta desc under 160 chars>",
    "slug": "<suggested-url-slug>"
  },
  "contentGaps": ["<topic 1>", "<topic 2>", "<topic 3>"],
  "strengths": ["<strength 1>", "<strength 2>"]
}

Content to analyze:
Target keyword: ${targetKeyword || "not specified"}
${url ? `URL: ${url}` : ""}

${content}`;

  try {
    const text = (await completeText([{ role: "user", content: prompt }], system, 2000)).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(text));
  } catch (e) {
    sendError(res, e, "SEO analysis failed");
  }
});

app.post("/api/seo/meta", async (req, res) => {
  const { topic, keywords, pageType } = req.body;

  const system = `You are an SEO specialist. Return ONLY valid JSON, no extra text.`;
  const prompt = `Generate SEO meta tags for:
Topic: ${topic}
Keywords: ${keywords}
Page type: ${pageType || "blog post"}

Return JSON:
{
  "title": "<60 char max>",
  "description": "<160 char max>",
  "keywords": ["kw1","kw2","kw3","kw4","kw5"],
  "ogTitle": "<og title>",
  "ogDescription": "<og desc>",
  "twitterTitle": "<twitter title>",
  "twitterDescription": "<twitter desc>",
  "canonicalSlug": "<slug>",
  "schema": { "@context":"https://schema.org","@type":"Article","headline":"<title>","description":"<desc>" }
}`;

  try {
    const text = (await completeText([{ role: "user", content: prompt }], system, 1000)).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(text));
  } catch (e) {
    sendError(res, e, "Meta generation failed");
  }
});

// ─── Marketing Copy ───────────────────────────────────────────────────────────
app.post("/api/marketing/generate", async (req, res) => {
  const { product, audience, copyType, tone, usp, platform } = req.body;

  const system = `You are a world-class copywriter with expertise in direct response marketing, brand storytelling, and conversion optimization. Write copy that converts.`;

  const copyTemplates = {
    "ad-copy": `Write 3 variations of ad copy for ${platform || "Google Ads"} for:\nProduct: ${product}\nUSP: ${usp}\nAudience: ${audience}\nTone: ${tone}\n\nFor each variation provide: Headline (max 30 chars), Description (max 90 chars), and CTA. Format with ## Variation 1/2/3`,
    "email-sequence": `Write a 3-email welcome/nurture sequence for:\nProduct: ${product}\nAudience: ${audience}\nTone: ${tone}\n\nEmail 1: Welcome (subject + body)\nEmail 2: Value delivery (subject + body)\nEmail 3: Soft pitch (subject + body)`,
    "social-posts": `Write 5 social media posts for ${platform || "LinkedIn/Twitter/Instagram"} about:\nProduct: ${product}\nAudience: ${audience}\nTone: ${tone}\nUSP: ${usp}\n\nMake each post unique in format (story, list, question, stat, CTA).`,
    "landing-page": `Write complete landing page copy for:\nProduct: ${product}\nAudience: ${audience}\nUSP: ${usp}\nTone: ${tone}\n\nInclude: Hero headline, subheadline, 3 benefit sections, social proof placeholder, FAQ (3 Q&A), and strong CTA section.`,
    "product-description": `Write a compelling product description for:\nProduct: ${product}\nAudience: ${audience}\nUSP: ${usp}\nTone: ${tone}\n\nInclude: Opening hook, key features (with benefits), specifications, and purchase CTA.`,
    "press-release": `Write a press release for:\nProduct/News: ${product}\nAudience: ${audience}\nTone: ${tone}\n\nFollow standard press release format with dateline, headline, subheadline, body (3 paragraphs), quote, boilerplate.`,
  };

  const prompt = copyTemplates[copyType] || copyTemplates["ad-copy"];
  await streamResponse(res, [{ role: "user", content: prompt }], system);
});

// ─── Content Ideas ────────────────────────────────────────────────────────────
app.post("/api/ideas/generate", async (req, res) => {
  const { niche, audience, platform, count } = req.body;

  const system = `You are a content strategist. Return ONLY valid JSON, no extra text.`;
  const prompt = `Generate ${count || 10} content ideas for:
Niche: ${niche}
Audience: ${audience}
Platform: ${platform || "blog"}

Return JSON array:
[{
  "title": "<compelling title>",
  "type": "<how-to|listicle|case-study|opinion|interview|guide>",
  "angle": "<unique angle>",
  "keywords": ["kw1","kw2"],
  "estimatedTraffic": "<High/Medium/Low>",
  "difficulty": "<Easy/Medium/Hard>",
  "outline": ["point1","point2","point3"]
}]`;

  try {
    const text = (await completeText([{ role: "user", content: prompt }], system, 3000)).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(text));
  } catch (e) {
    sendError(res, e, "Idea generation failed");
  }
});

// ─── Rewrite / Improve Content ────────────────────────────────────────────────
app.post("/api/content/rewrite", async (req, res) => {
  const { content, goal, tone } = req.body;

  const system = `You are an expert editor and content optimizer.`;
  const prompt = `${goal === "improve" ? "Improve and enhance" : goal === "simplify" ? "Simplify and clarify" : goal === "expand" ? "Expand and add depth to" : "Rewrite"} this content.

Tone: ${tone || "maintain original"}
Goal: ${goal}

Original content:
${content}

Provide the rewritten version with a brief note on key changes made.`;

  await streamResponse(res, [{ role: "user", content: prompt }], system);
});

// ─── Keyword Research ─────────────────────────────────────────────────────────
app.post("/api/seo/keywords", async (req, res) => {
  const { seed, industry, intent } = req.body;

  const system = `You are an SEO keyword research expert. Return ONLY valid JSON.`;
  const prompt = `Generate keyword research for:
Seed keyword: ${seed}
Industry: ${industry || "general"}
Search intent: ${intent || "informational"}

Return JSON:
{
  "primary": [{ "keyword": "", "volume": "", "difficulty": "", "intent": "", "cpc": "" }],
  "longTail": [{ "keyword": "", "volume": "", "difficulty": "", "intent": "" }],
  "questions": ["question1", "question2", "question3", "question4", "question5"],
  "relatedTopics": ["topic1", "topic2", "topic3"],
  "contentAngles": ["angle1", "angle2", "angle3"]
}

Primary: 5 keywords, LongTail: 8 keywords`;

  try {
    const text = (await completeText([{ role: "user", content: prompt }], system, 2000)).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(text));
  } catch (e) {
    sendError(res, e, "Keyword research failed");
  }
});

// ─── Content Calendar ─────────────────────────────────────────────────────────
app.post("/api/calendar/generate", async (req, res) => {
  const { brand, goals, weeks, platforms } = req.body;

  const system = `You are a content strategist. Return ONLY valid JSON.`;
  const prompt = `Create a ${weeks || 4}-week content calendar for:
Brand: ${brand}
Goals: ${goals}
Platforms: ${(platforms || ["blog", "social"]).join(", ")}

Return JSON:
{
  "weeks": [
    {
      "week": 1,
      "theme": "<weekly theme>",
      "posts": [
        {
          "day": "<Monday etc>",
          "platform": "<platform>",
          "type": "<content type>",
          "title": "<title>",
          "caption": "<brief caption>",
          "hashtags": ["#tag1"],
          "cta": "<call to action>"
        }
      ]
    }
  ]
}`;

  try {
    const text = (await completeText([{ role: "user", content: prompt }], system, 4000)).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(text));
  } catch (e) {
    sendError(res, e, "Calendar generation failed");
  }
});

// ─── Brand Voice Analyzer ─────────────────────────────────────────────────────
app.post("/api/brand/voice", async (req, res) => {
  const { samples, brandName } = req.body;

  const system = `You are a brand strategist. Return ONLY valid JSON.`;
  const prompt = `Analyze the brand voice from these content samples for ${brandName || "this brand"}:

${samples}

Return JSON:
{
  "voiceAttributes": ["attribute1","attribute2","attribute3","attribute4"],
  "toneSpectrum": { "formal": <0-100>, "playful": <0-100>, "authoritative": <0-100>, "empathetic": <0-100> },
  "writingStyle": { "sentenceLength": "<short/medium/long>", "vocabulary": "<simple/intermediate/advanced>", "pointOfView": "<first/second/third>" },
  "brandPersonality": "<2-3 sentence description>",
  "doList": ["do1","do2","do3"],
  "dontList": ["dont1","dont2","dont3"],
  "samplePhrases": ["phrase1","phrase2","phrase3"]
}`;

  try {
    const text = (await completeText([{ role: "user", content: prompt }], system, 1500)).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(text));
  } catch (e) {
    sendError(res, e, "Voice analysis failed");
  }
});

app.get("/api/health", (req, res) => res.json({ status: "ok", version: "1.0.0" }));

app.listen(PORT, () => console.log(`✅ ContentForge server running on port ${PORT}`));
