import React, { useState } from "react";
import { Tags, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";
import copy from "copy-to-clipboard";
import { apiUrl, readApiError } from "../lib/api";

export default function MetaGenerator() {
  const [form, setForm] = useState({ topic: "", keywords: "", pageType: "blog post" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState({});

  const generate = async () => {
    if (!form.topic.trim()) { toast.error("Enter a topic or page description"); return; }
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/seo/meta"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      setResult(await res.json());
      toast.success("Meta tags generated!");
    } catch (e) { toast.error(e.message || "Generation failed"); }
    finally { setLoading(false); }
  };

  const handleCopy = (key, value) => {
    copy(value);
    setCopied(p => ({ ...p, [key]: true }));
    toast.success("Copied!");
    setTimeout(() => setCopied(p => ({ ...p, [key]: false })), 1500);
  };

  const MetaField = ({ label, value, fieldKey, charLimit, isArray }) => {
    const displayVal = isArray ? value?.join(", ") : value;
    const charCount = displayVal?.length || 0;
    const isOver = charLimit && charCount > charLimit;
    return (
      <div className="card card-sm" style={{ marginBottom: "12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)" }}>{label}</span>
            {charLimit && (
              <span style={{ fontSize: "10px", color: isOver ? "var(--red)" : "var(--text-3)", fontFamily: "var(--font-mono)" }}>
                {charCount}/{charLimit}
              </span>
            )}
          </div>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleCopy(fieldKey, displayVal)}>
            {copied[fieldKey] ? <Check size={13} style={{ color: "var(--green)" }} /> : <Copy size={13} />}
          </button>
        </div>
        <div style={{
          fontSize: "13.5px", color: "var(--text)", lineHeight: 1.5,
          background: "var(--bg-3)", padding: "10px 12px", borderRadius: "7px",
          border: `1px solid ${isOver ? "var(--red)" : "var(--border)"}`,
          fontFamily: isArray ? "var(--font-mono)" : "inherit",
          wordBreak: "break-all",
        }}>
          {displayVal || "—"}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1>Meta Tag Generator</h1>
        <p>Generate SEO-optimized titles, descriptions, Open Graph tags, and structured data</p>
      </div>

      <div className="grid-2" style={{ gap: "24px" }}>
        <div className="card">
          <div className="form-group">
            <label>Page Topic / Description *</label>
            <textarea value={form.topic} onChange={e => setForm(p => ({ ...p, topic: e.target.value }))}
              placeholder="Describe your page content, e.g. 'A beginner's guide to email marketing for small businesses'" style={{ minHeight: "100px" }} />
          </div>
          <div className="form-group">
            <label>Target Keywords</label>
            <input type="text" value={form.keywords} onChange={e => setForm(p => ({ ...p, keywords: e.target.value }))}
              placeholder="e.g. email marketing, small business, newsletter" />
          </div>
          <div className="form-group">
            <label>Page Type</label>
            <select value={form.pageType} onChange={e => setForm(p => ({ ...p, pageType: e.target.value }))}>
              <option>blog post</option>
              <option>product page</option>
              <option>landing page</option>
              <option>about page</option>
              <option>service page</option>
              <option>category page</option>
              <option>homepage</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={generate} disabled={loading}>
            <Tags size={15} />
            {loading ? "Generating..." : "Generate Meta Tags"}
          </button>

          {/* Tips */}
          <div style={{ marginTop: "20px", padding: "14px", background: "var(--bg-3)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "10px" }}>Character Limits</div>
            {[["Title Tag", "50–60 chars"], ["Meta Description", "150–160 chars"], ["OG Title", "60 chars"], ["URL Slug", "3–5 words"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "12.5px" }}>
                <span style={{ color: "var(--text-2)" }}>{k}</span>
                <span style={{ color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          {!result && !loading && (
            <div className="card" style={{ textAlign: "center", padding: "60px 24px", color: "var(--text-3)" }}>
              <Tags size={32} style={{ marginBottom: "12px", opacity: 0.4 }} />
              <div>Generated meta tags will appear here</div>
            </div>
          )}
          {loading && <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: "70px", borderRadius: "10px" }} />)}
          </div>}
          {result && (
            <div className="fade-in">
              {/* Copy All button */}
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "14px" }}>
                <button className="btn btn-secondary btn-sm" onClick={() => {
                  const html = `<title>${result.title}</title>\n<meta name="description" content="${result.description}">\n<meta name="keywords" content="${result.keywords?.join(", ")}">\n<meta property="og:title" content="${result.ogTitle}">\n<meta property="og:description" content="${result.ogDescription}">\n<meta name="twitter:title" content="${result.twitterTitle}">\n<meta name="twitter:description" content="${result.twitterDescription}">`;
                  copy(html);
                  toast.success("All meta tags copied as HTML!");
                }}>
                  <Copy size={13} /> Copy All as HTML
                </button>
              </div>

              <MetaField label="Title Tag" fieldKey="title" value={result.title} charLimit={60} />
              <MetaField label="Meta Description" fieldKey="desc" value={result.description} charLimit={160} />
              <MetaField label="Keywords" fieldKey="kw" value={result.keywords} isArray />
              <MetaField label="Canonical Slug" fieldKey="slug" value={result.canonicalSlug} />

              <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", margin: "16px 0 10px" }}>Open Graph</div>
              <MetaField label="OG Title" fieldKey="ogTitle" value={result.ogTitle} charLimit={60} />
              <MetaField label="OG Description" fieldKey="ogDesc" value={result.ogDescription} charLimit={200} />

              <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", margin: "16px 0 10px" }}>Twitter Card</div>
              <MetaField label="Twitter Title" fieldKey="twTitle" value={result.twitterTitle} charLimit={70} />
              <MetaField label="Twitter Description" fieldKey="twDesc" value={result.twitterDescription} charLimit={200} />

              {result.schema && (
                <>
                  <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", margin: "16px 0 10px" }}>Structured Data (JSON-LD)</div>
                  <div className="card card-sm" style={{ position: "relative" }}>
                    <button className="btn btn-ghost btn-sm btn-icon" style={{ position: "absolute", top: "10px", right: "10px" }}
                      onClick={() => { copy(JSON.stringify(result.schema, null, 2)); toast.success("Schema copied!"); }}>
                      <Copy size={13} />
                    </button>
                    <pre style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-2)", overflowX: "auto", lineHeight: 1.6 }}>
                      {JSON.stringify(result.schema, null, 2)}
                    </pre>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
