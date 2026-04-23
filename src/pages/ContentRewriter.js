import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { useStream } from "../hooks/useStream";
import StreamOutput from "../components/shared/StreamOutput";

const GOALS = [
  { value: "improve", label: "✨ Improve", desc: "Enhance clarity, engagement, and impact" },
  { value: "simplify", label: "📖 Simplify", desc: "Make it easier to read and understand" },
  { value: "expand", label: "📝 Expand", desc: "Add depth, details, and examples" },
  { value: "rewrite", label: "🔄 Rewrite", desc: "Complete rewrite with same meaning" },
  { value: "formal", label: "🎩 Formalize", desc: "Make more professional and formal" },
  { value: "casual", label: "😊 Casualize", desc: "Make more conversational and friendly" },
];

export default function ContentRewriter() {
  const { output, isStreaming, stream, reset } = useStream();
  const [form, setForm] = useState({ content: "", goal: "improve", tone: "maintain original" });

  const rewrite = async () => {
    if (!form.content.trim()) { toast.error("Paste content to rewrite"); return; }
    await stream("/content/rewrite", form);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Content Rewriter</h1>
        <p>Improve, simplify, expand, or completely rewrite any content with AI</p>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "12px" }}>Rewrite Goal</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
          {GOALS.map(g => (
            <button key={g.value} onClick={() => setForm(p => ({ ...p, goal: g.value }))}
              style={{
                background: form.goal === g.value ? "var(--accent-dim)" : "var(--bg-2)",
                border: `1px solid ${form.goal === g.value ? "var(--accent-border)" : "var(--border)"}`,
                borderRadius: "var(--radius)", padding: "12px 14px", cursor: "pointer", textAlign: "left", transition: "all 0.15s",
              }}>
              <div style={{ fontWeight: 600, fontSize: "13px", color: form.goal === g.value ? "var(--accent)" : "var(--text)", marginBottom: "3px" }}>{g.label}</div>
              <div style={{ fontSize: "11.5px", color: "var(--text-3)" }}>{g.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ gap: "24px" }}>
        <div>
          <div className="card">
            <div className="form-group">
              <label>Original Content *</label>
              <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                placeholder="Paste the content you want to rewrite..." style={{ minHeight: "220px" }} />
            </div>
            <div className="form-group">
              <label>Target Tone</label>
              <select value={form.tone} onChange={e => setForm(p => ({ ...p, tone: e.target.value }))}>
                <option>maintain original</option>
                <option>professional</option>
                <option>conversational</option>
                <option>authoritative</option>
                <option>friendly</option>
                <option>persuasive</option>
                <option>educational</option>
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={rewrite} disabled={isStreaming}>
              <RefreshCw size={15} />
              {isStreaming ? "Rewriting..." : "Rewrite Content"}
            </button>
          </div>
          {form.content && (
            <div style={{ marginTop: "10px", padding: "10px 14px", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "12px", color: "var(--text-3)" }}>
              Original: {form.content.split(/\s+/).filter(Boolean).length} words · {form.content.length} chars
            </div>
          )}
        </div>
        <StreamOutput output={output} isStreaming={isStreaming} onReset={reset} label="Rewritten Content" />
      </div>
    </div>
  );
}
