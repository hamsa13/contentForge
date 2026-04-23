import React, { useState } from "react";
import { Megaphone } from "lucide-react";
import toast from "react-hot-toast";
import { useStream } from "../hooks/useStream";
import StreamOutput from "../components/shared/StreamOutput";

const COPY_TYPES = [
  { value: "ad-copy", label: "Ad Copy", desc: "Google/Meta/LinkedIn ads" },
  { value: "email-sequence", label: "Email Sequence", desc: "3-email nurture series" },
  { value: "social-posts", label: "Social Posts", desc: "Platform-native posts" },
  { value: "landing-page", label: "Landing Page", desc: "Full conversion copy" },
  { value: "product-description", label: "Product Description", desc: "E-commerce copy" },
  { value: "press-release", label: "Press Release", desc: "Media announcement" },
];

export default function MarketingCopy() {
  const { output, isStreaming, error, stream, reset } = useStream();
  const [form, setForm] = useState({
    product: "", audience: "", copyType: "ad-copy",
    tone: "professional", usp: "", platform: "",
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleGenerate = async () => {
    if (!form.product.trim()) { toast.error("Describe your product/service"); return; }
    await stream("/marketing/generate", form);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Marketing Copy Generator</h1>
        <p>Craft high-converting ads, emails, landing pages, and more with AI</p>
      </div>

      <div className="grid-2" style={{ gap: "24px" }}>
        <div>
          {/* Copy Type Selector */}
          <div className="card" style={{ marginBottom: "16px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "12px" }}>Copy Type</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {COPY_TYPES.map(ct => (
                <button key={ct.value}
                  onClick={() => set("copyType", ct.value)}
                  style={{
                    background: form.copyType === ct.value ? "var(--accent-dim)" : "var(--bg-3)",
                    border: `1px solid ${form.copyType === ct.value ? "var(--accent-border)" : "var(--border)"}`,
                    borderRadius: "8px", padding: "10px 12px", cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                  }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: form.copyType === ct.value ? "var(--accent)" : "var(--text)", marginBottom: "2px" }}>{ct.label}</div>
                  <div style={{ fontSize: "11px", color: "var(--text-3)" }}>{ct.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="form-group">
              <label>Product / Service *</label>
              <textarea value={form.product} onChange={e => set("product", e.target.value)}
                placeholder="Describe your product or service in detail..." style={{ minHeight: "80px" }} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Target Audience</label>
                <input type="text" value={form.audience} onChange={e => set("audience", e.target.value)}
                  placeholder="e.g. SaaS founders, 30-45" />
              </div>
              <div className="form-group">
                <label>Tone</label>
                <select value={form.tone} onChange={e => set("tone", e.target.value)}>
                  <option>professional</option>
                  <option>bold & punchy</option>
                  <option>friendly</option>
                  <option>urgent</option>
                  <option>luxury</option>
                  <option>playful</option>
                  <option>empathetic</option>
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Unique Selling Point</label>
                <input type="text" value={form.usp} onChange={e => set("usp", e.target.value)}
                  placeholder="What makes you different?" />
              </div>
              <div className="form-group">
                <label>Platform</label>
                <input type="text" value={form.platform} onChange={e => set("platform", e.target.value)}
                  placeholder="e.g. Google Ads, LinkedIn" />
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleGenerate} disabled={isStreaming}>
              <Megaphone size={15} />
              {isStreaming ? "Writing Copy..." : "Generate Copy"}
            </button>
          </div>
        </div>

        <StreamOutput output={output} isStreaming={isStreaming} onReset={reset} label="Generated Copy" />
      </div>
    </div>
  );
}
