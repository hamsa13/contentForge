import React, { useState } from "react";
import { Wand2, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { useStream } from "../hooks/useStream";
import StreamOutput from "../components/shared/StreamOutput";

export default function BlogGenerator() {
  const { output, isStreaming, error, stream, reset } = useStream();
  const [form, setForm] = useState({
    topic: "", tone: "professional", length: "medium",
    audience: "", keywords: "", type: "blog post",
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    if (!form.topic.trim()) { toast.error("Please enter a topic"); return; }
    toast.success("Generating your article...");
    await stream("/blog/generate", form);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Blog Generator</h1>
        <p>Generate SEO-optimized articles, how-tos, and long-form content with AI</p>
      </div>

      <div className="grid-2" style={{ gap: "24px" }}>
        {/* Form */}
        <div>
          <div className="card">
            <div className="form-group">
              <label>Topic / Title *</label>
              <input type="text" value={form.topic} onChange={e => set("topic", e.target.value)}
                placeholder="e.g. The complete guide to SEO for beginners" />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Content Type</label>
                <select value={form.type} onChange={e => set("type", e.target.value)}>
                  <option>blog post</option>
                  <option>how-to guide</option>
                  <option>listicle</option>
                  <option>case study</option>
                  <option>opinion piece</option>
                  <option>news article</option>
                  <option>tutorial</option>
                  <option>comparison article</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tone</label>
                <select value={form.tone} onChange={e => set("tone", e.target.value)}>
                  <option>professional</option>
                  <option>casual & friendly</option>
                  <option>authoritative</option>
                  <option>humorous</option>
                  <option>educational</option>
                  <option>conversational</option>
                  <option>inspirational</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Length</label>
                <select value={form.length} onChange={e => set("length", e.target.value)}>
                  <option value="short">Short (600–800w)</option>
                  <option value="medium">Medium (1200–1500w)</option>
                  <option value="long">Long (2000–2500w)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Target Audience</label>
                <input type="text" value={form.audience} onChange={e => set("audience", e.target.value)}
                  placeholder="e.g. small business owners" />
              </div>
            </div>

            <div className="form-group">
              <label>Focus Keywords</label>
              <input type="text" value={form.keywords} onChange={e => set("keywords", e.target.value)}
                placeholder="e.g. SEO optimization, search rankings, organic traffic" />
            </div>

            <button className="btn btn-primary btn-lg" onClick={handleGenerate}
              disabled={isStreaming} style={{ width: "100%" }}>
              <Wand2 size={16} />
              {isStreaming ? "Generating Article..." : "Generate Article"}
            </button>

            {error && <div style={{ marginTop: "12px", padding: "10px", background: "var(--red-dim)", border: "1px solid var(--red)", borderRadius: "8px", color: "var(--red)", fontSize: "13px" }}>{error}</div>}
          </div>

          {/* Tips */}
          <div className="card" style={{ marginTop: "16px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "12px" }}>Writing Tips</div>
            {["Be specific with your topic for better results", "Add target keywords to improve SEO optimization", "Specify your audience for tailored content tone", "Use 'long' length for comprehensive pillar content"].map((tip, i) => (
              <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "8px", fontSize: "13px", color: "var(--text-2)" }}>
                <span style={{ color: "var(--accent)" }}>✦</span> {tip}
              </div>
            ))}
          </div>
        </div>

        {/* Output */}
        <StreamOutput output={output} isStreaming={isStreaming} onReset={reset} label="Generated Article" />
      </div>
    </div>
  );
}
