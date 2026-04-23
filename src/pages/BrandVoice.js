import React, { useState } from "react";
import { Mic } from "lucide-react";
import toast from "react-hot-toast";
import { apiUrl, readApiError } from "../lib/api";

export default function BrandVoice() {
  const [form, setForm] = useState({ brandName: "", samples: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!form.samples.trim() || form.samples.length < 50) { toast.error("Paste at least 50 characters of brand content"); return; }
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/brand/voice"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      setResult(await res.json());
      toast.success("Brand voice analyzed!");
    } catch (e) { toast.error(e.message || "Analysis failed"); }
    finally { setLoading(false); }
  };

  const ToneBar = ({ label, value }) => (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span style={{ fontSize: "12.5px", color: "var(--text-2)" }}>{label}</span>
        <span style={{ fontSize: "12px", fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{value}%</span>
      </div>
      <div style={{ height: "6px", background: "var(--border)", borderRadius: "3px" }}>
        <div style={{ height: "100%", width: `${value}%`, background: "var(--accent)", borderRadius: "3px", transition: "width 0.8s ease" }} />
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>Brand Voice Analyzer</h1>
        <p>Analyze your content samples to define and codify your brand personality</p>
      </div>

      <div className="grid-2" style={{ gap: "24px" }}>
        <div className="card">
          <div className="form-group">
            <label>Brand / Company Name</label>
            <input type="text" value={form.brandName} onChange={e => setForm(p => ({ ...p, brandName: e.target.value }))}
              placeholder="e.g. Notion, Stripe, Your Brand" />
          </div>
          <div className="form-group">
            <label>Content Samples *</label>
            <textarea value={form.samples} onChange={e => setForm(p => ({ ...p, samples: e.target.value }))}
              placeholder="Paste 3-5 samples of your existing content: email copy, blog posts, social captions, website copy, etc.&#10;&#10;More samples = better analysis." style={{ minHeight: "280px" }} />
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={analyze} disabled={loading}>
            <Mic size={15} />
            {loading ? "Analyzing Voice..." : "Analyze Brand Voice"}
          </button>
        </div>

        <div>
          {!result && !loading && (
            <div className="card" style={{ textAlign: "center", padding: "60px 24px", color: "var(--text-3)" }}>
              <Mic size={32} style={{ marginBottom: "12px", opacity: 0.4 }} />
              <div>Your brand voice profile will appear here</div>
            </div>
          )}
          {loading && <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: "60px", borderRadius: "10px" }} />)}
          </div>}
          {result && (
            <div className="fade-in">
              {/* Personality */}
              <div className="card" style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "10px" }}>Brand Personality</div>
                <p style={{ fontSize: "14px", color: "var(--text-2)", lineHeight: 1.6 }}>{result.brandPersonality}</p>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "12px" }}>
                  {result.voiceAttributes?.map((a, i) => (
                    <span key={i} className="badge badge-amber">{a}</span>
                  ))}
                </div>
              </div>

              {/* Tone Spectrum */}
              <div className="card" style={{ marginBottom: "16px" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "14px" }}>Tone Spectrum</div>
                {result.toneSpectrum && Object.entries(result.toneSpectrum).map(([k, v]) => (
                  <ToneBar key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} value={v} />
                ))}
              </div>

              {/* Do / Don't */}
              <div className="grid-2">
                <div className="card">
                  <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--green)", marginBottom: "10px" }}>✓ Do</div>
                  {result.doList?.map((d, i) => (
                    <div key={i} style={{ fontSize: "12.5px", color: "var(--text-2)", marginBottom: "6px" }}>• {d}</div>
                  ))}
                </div>
                <div className="card">
                  <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--red)", marginBottom: "10px" }}>✗ Don't</div>
                  {result.dontList?.map((d, i) => (
                    <div key={i} style={{ fontSize: "12.5px", color: "var(--text-2)", marginBottom: "6px" }}>• {d}</div>
                  ))}
                </div>
              </div>

              {/* Sample Phrases */}
              {result.samplePhrases?.length > 0 && (
                <div className="card" style={{ marginTop: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "10px" }}>Signature Phrases</div>
                  {result.samplePhrases.map((p, i) => (
                    <div key={i} style={{ fontStyle: "italic", fontSize: "13.5px", color: "var(--text)", padding: "8px 12px", background: "var(--accent-dim)", border: "1px solid var(--accent-border)", borderRadius: "6px", marginBottom: "6px" }}>
                      "{p}"
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
