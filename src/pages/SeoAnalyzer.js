import React, { useState } from "react";
import { Search, AlertCircle, CheckCircle, TrendingUp, Copy } from "lucide-react";
import toast from "react-hot-toast";
import copy from "copy-to-clipboard";
import { apiUrl, readApiError } from "../lib/api";

export default function SeoAnalyzer() {
  const [form, setForm] = useState({ content: "", targetKeyword: "", url: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("overview");

  const analyze = async () => {
    if (!form.content.trim()) { toast.error("Paste your content first"); return; }
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/seo/analyze"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      const data = await res.json();
      setResult(data);
      toast.success("SEO analysis complete!");
    } catch (e) { toast.error(e.message || "Analysis failed"); }
    finally { setLoading(false); }
  };

  const priorityColor = { High: "var(--red)", Medium: "var(--accent)", Low: "var(--green)" };
  const gradeColor = { A: "var(--green)", B: "var(--green)", C: "var(--accent)", D: "var(--accent)", F: "var(--red)" };

  const CircleScore = ({ score }) => {
    const r = 44; const circ = 2 * Math.PI * r;
    const fill = ((100 - score) / 100) * circ;
    const color = score >= 80 ? "var(--green)" : score >= 60 ? "var(--accent)" : "var(--red)";
    return (
      <div style={{ position: "relative", width: "110px", height: "110px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="110" height="110" viewBox="0 0 110 110" style={{ transform: "rotate(-90deg)", position: "absolute" }}>
          <circle cx="55" cy="55" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
          <circle cx="55" cy="55" r={r} fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={fill} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "24px", fontWeight: 700, fontFamily: "var(--font-mono)", color }}>{score}</div>
          <div style={{ fontSize: "11px", color: "var(--text-3)" }}>/ 100</div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1>SEO Analyzer</h1>
        <p>Get a comprehensive SEO audit and actionable improvement suggestions</p>
      </div>

      <div className="grid-2" style={{ gap: "24px" }}>
        <div>
          <div className="card">
            <div className="form-group">
              <label>Paste Your Content *</label>
              <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                placeholder="Paste your article, blog post, or page content here..." style={{ minHeight: "200px" }} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Target Keyword</label>
                <input type="text" value={form.targetKeyword} onChange={e => setForm(p => ({ ...p, targetKeyword: e.target.value }))}
                  placeholder="e.g. content marketing" />
              </div>
              <div className="form-group">
                <label>Page URL (optional)</label>
                <input type="url" value={form.url} onChange={e => setForm(p => ({ ...p, url: e.target.value }))}
                  placeholder="https://example.com/page" />
              </div>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={analyze} disabled={loading}>
              <Search size={15} />
              {loading ? "Analyzing..." : "Analyze SEO"}
            </button>
          </div>
        </div>

        {/* Results */}
        <div>
          {!result && !loading && (
            <div className="card" style={{ textAlign: "center", padding: "60px 24px", color: "var(--text-3)" }}>
              <Search size={32} style={{ marginBottom: "12px", opacity: 0.4 }} />
              <div>Paste content and click analyze</div>
            </div>
          )}
          {loading && (
            <div className="card" style={{ padding: "40px" }}>
              {[80, 60, 90, 70, 50].map((w, i) => (
                <div key={i} className="skeleton" style={{ height: "16px", width: `${w}%`, marginBottom: "12px" }} />
              ))}
            </div>
          )}
          {result && (
            <div className="fade-in">
              {/* Score Header */}
              <div className="card" style={{ marginBottom: "16px", display: "flex", gap: "24px", alignItems: "center" }}>
                <CircleScore score={result.score} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 700, color: "var(--text)" }}>SEO Score</div>
                    <div style={{ fontSize: "24px", fontWeight: 700, color: gradeColor[result.grade] }}>{result.grade}</div>
                  </div>
                  <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                    <span className="badge badge-neutral">{result.wordCount} words</span>
                    <span className="badge badge-neutral">Density: {result.keywordDensity}</span>
                    <span className="badge badge-neutral">Readability: {result.readabilityScore}</span>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="tabs" style={{ marginBottom: "16px" }}>
                {["overview", "meta", "gaps"].map(t => (
                  <div key={t} className={`tab-item ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </div>
                ))}
              </div>

              {tab === "overview" && (
                <div>
                  {/* Strengths */}
                  {result.strengths?.length > 0 && (
                    <div className="card card-sm" style={{ marginBottom: "12px", background: "var(--green-dim)", borderColor: "rgba(16,185,129,0.3)" }}>
                      <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--green)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.1em" }}>Strengths</div>
                      {result.strengths.map((s, i) => (
                        <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "6px", fontSize: "13px", color: "var(--text-2)" }}>
                          <CheckCircle size={14} style={{ color: "var(--green)", flexShrink: 0, marginTop: "1px" }} /> {s}
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Suggestions */}
                  {result.suggestions?.map((s, i) => (
                    <div key={i} className="card card-sm" style={{ marginBottom: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.category}</span>
                        <span className={`badge badge-${s.priority === "High" ? "red" : s.priority === "Medium" ? "amber" : "green"}`}>{s.priority}</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: "13.5px", color: "var(--text)", marginBottom: "4px" }}>{s.issue}</div>
                      <div style={{ fontSize: "12.5px", color: "var(--text-2)" }}>{s.fix}</div>
                    </div>
                  ))}
                </div>
              )}

              {tab === "meta" && result.metaSuggestions && (
                <div>
                  {Object.entries(result.metaSuggestions).map(([k, v]) => (
                    <div key={k} className="card card-sm" style={{ marginBottom: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "4px" }}>{k}</div>
                          <div style={{ fontSize: "13.5px", color: "var(--text)" }}>{v}</div>
                        </div>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { copy(v); toast.success("Copied!"); }}>
                          <Copy size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === "gaps" && (
                <div>
                  <div className="card card-sm" style={{ marginBottom: "12px" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "10px" }}>Content Gaps</div>
                    {result.contentGaps?.map((g, i) => (
                      <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "8px", fontSize: "13px", color: "var(--text-2)" }}>
                        <TrendingUp size={14} style={{ color: "var(--blue)", flexShrink: 0, marginTop: "1px" }} /> {g}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
