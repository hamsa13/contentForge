import React, { useState } from "react";
import { Key, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";
import { apiUrl, readApiError } from "../lib/api";

export default function KeywordResearch() {
  const [form, setForm] = useState({ seed: "", industry: "", intent: "informational" });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("primary");

  const research = async () => {
    if (!form.seed.trim()) { toast.error("Enter a seed keyword"); return; }
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/seo/keywords"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      setData(await res.json());
      toast.success("Keyword research complete!");
    } catch (e) { toast.error(e.message || "Research failed"); }
    finally { setLoading(false); }
  };

  const diffColor = (d) => {
    const n = parseInt(d);
    if (isNaN(n)) return "var(--text-3)";
    return n < 30 ? "var(--green)" : n < 60 ? "var(--accent)" : "var(--red)";
  };

  return (
    <div>
      <div className="page-header">
        <h1>Keyword Research</h1>
        <p>Discover high-value keywords, long-tail opportunities, and search intent signals</p>
      </div>

      <div className="card" style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div className="form-group" style={{ flex: "1 1 200px", marginBottom: 0 }}>
            <label>Seed Keyword *</label>
            <input type="text" value={form.seed} onChange={e => setForm(p => ({ ...p, seed: e.target.value }))}
              placeholder="e.g. email marketing, react hooks" />
          </div>
          <div className="form-group" style={{ flex: "1 1 160px", marginBottom: 0 }}>
            <label>Industry</label>
            <input type="text" value={form.industry} onChange={e => setForm(p => ({ ...p, industry: e.target.value }))}
              placeholder="e.g. SaaS, e-commerce" />
          </div>
          <div className="form-group" style={{ flex: "0 1 160px", marginBottom: 0 }}>
            <label>Search Intent</label>
            <select value={form.intent} onChange={e => setForm(p => ({ ...p, intent: e.target.value }))}>
              <option value="informational">Informational</option>
              <option value="commercial">Commercial</option>
              <option value="transactional">Transactional</option>
              <option value="navigational">Navigational</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={research} disabled={loading}>
            <Key size={15} />
            {loading ? "Researching..." : "Research Keywords"}
          </button>
        </div>
      </div>

      {loading && <div style={{ display: "flex", gap: "12px", flexDirection: "column" }}>
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: "48px", borderRadius: "8px" }} />)}
      </div>}

      {data && (
        <div className="fade-in">
          <div className="tabs" style={{ marginBottom: "20px" }}>
            {["primary", "longtail", "questions", "angles"].map(t => (
              <div key={t} className={`tab-item ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                {t === "longtail" ? "Long-tail" : t.charAt(0).toUpperCase() + t.slice(1)}
              </div>
            ))}
          </div>

          {tab === "primary" && (
            <div className="card">
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["Keyword", "Volume", "Difficulty", "Intent", "CPC"].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.primary?.map((kw, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "10px 12px", fontWeight: 500, color: "var(--text)", fontSize: "13.5px" }}>{kw.keyword}</td>
                      <td style={{ padding: "10px 12px", color: "var(--text-2)", fontFamily: "var(--font-mono)", fontSize: "13px" }}>{kw.volume}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{ color: diffColor(kw.difficulty), fontFamily: "var(--font-mono)", fontSize: "13px" }}>{kw.difficulty}</span>
                      </td>
                      <td style={{ padding: "10px 12px" }}><span className="badge badge-neutral">{kw.intent}</span></td>
                      <td style={{ padding: "10px 12px", color: "var(--text-2)", fontFamily: "var(--font-mono)", fontSize: "13px" }}>{kw.cpc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "longtail" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {data.longTail?.map((kw, i) => (
                <div key={i} className="card card-sm">
                  <div style={{ fontWeight: 600, color: "var(--text)", fontSize: "13.5px", marginBottom: "6px" }}>{kw.keyword}</div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <span className="badge badge-neutral">{kw.volume} vol</span>
                    <span className="badge badge-neutral">{kw.difficulty} diff</span>
                    <span className="badge badge-blue">{kw.intent}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "questions" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {data.questions?.map((q, i) => (
                <div key={i} className="card card-sm" style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <span style={{ color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: "11px" }}>Q{i + 1}</span>
                  <span style={{ color: "var(--text)", fontSize: "13.5px" }}>{q}</span>
                </div>
              ))}
            </div>
          )}

          {tab === "angles" && (
            <div className="grid-2">
              <div className="card">
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "12px" }}>Content Angles</div>
                {data.contentAngles?.map((a, i) => (
                  <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "8px", fontSize: "13px", color: "var(--text-2)" }}>
                    <TrendingUp size={14} style={{ color: "var(--blue)", flexShrink: 0, marginTop: "1px" }} /> {a}
                  </div>
                ))}
              </div>
              <div className="card">
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "12px" }}>Related Topics</div>
                {data.relatedTopics?.map((t, i) => (
                  <div key={i} className="chip" style={{ marginBottom: "6px", display: "flex" }}>{t}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
