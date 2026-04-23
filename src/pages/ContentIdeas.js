import React, { useState } from "react";
import { Lightbulb, TrendingUp, BarChart2 } from "lucide-react";
import toast from "react-hot-toast";
import { apiUrl, readApiError } from "../lib/api";

export default function ContentIdeas() {
  const [form, setForm] = useState({ niche: "", audience: "", platform: "blog", count: 10 });
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const generate = async () => {
    if (!form.niche.trim()) { toast.error("Enter your niche or topic"); return; }
    setLoading(true);
    setIdeas([]);
    try {
      const res = await fetch(apiUrl("/api/ideas/generate"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      const data = await res.json();
      setIdeas(Array.isArray(data) ? data : []);
      toast.success(`Generated ${data.length} ideas!`);
    } catch (e) { toast.error(e.message || "Generation failed"); }
    finally { setLoading(false); }
  };

  const typeColor = { "how-to": "badge-blue", listicle: "badge-green", "case-study": "badge-purple", opinion: "badge-amber", interview: "badge-neutral", guide: "badge-blue" };
  const trafficColor = { High: "var(--green)", Medium: "var(--accent)", Low: "var(--red)" };
  const diffColor = { Easy: "var(--green)", Medium: "var(--accent)", Hard: "var(--red)" };

  return (
    <div>
      <div className="page-header">
        <h1>Content Ideas</h1>
        <p>Discover trending, high-traffic topic ideas tailored to your niche</p>
      </div>

      <div className="card" style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div className="form-group" style={{ flex: "1 1 200px", marginBottom: 0 }}>
            <label>Niche / Topic *</label>
            <input type="text" value={form.niche} onChange={e => setForm(p => ({ ...p, niche: e.target.value }))}
              placeholder="e.g. sustainable fashion, B2B SaaS, personal finance" />
          </div>
          <div className="form-group" style={{ flex: "1 1 180px", marginBottom: 0 }}>
            <label>Target Audience</label>
            <input type="text" value={form.audience} onChange={e => setForm(p => ({ ...p, audience: e.target.value }))}
              placeholder="e.g. millennials, founders" />
          </div>
          <div className="form-group" style={{ flex: "0 1 140px", marginBottom: 0 }}>
            <label>Platform</label>
            <select value={form.platform} onChange={e => setForm(p => ({ ...p, platform: e.target.value }))}>
              <option value="blog">Blog</option>
              <option value="YouTube">YouTube</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="newsletter">Newsletter</option>
              <option value="podcast">Podcast</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: "0 1 120px", marginBottom: 0 }}>
            <label>Count</label>
            <select value={form.count} onChange={e => setForm(p => ({ ...p, count: +e.target.value }))}>
              {[5, 10, 15, 20].map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={generate} disabled={loading} style={{ flexShrink: 0 }}>
            <Lightbulb size={15} />
            {loading ? "Generating..." : "Generate Ideas"}
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card" style={{ padding: "16px" }}>
              {[70, 50, 90].map((w, j) => (
                <div key={j} className="skeleton" style={{ height: "14px", width: `${w}%`, marginBottom: "8px" }} />
              ))}
            </div>
          ))}
        </div>
      )}

      {ideas.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {ideas.map((idea, i) => (
            <div key={i} className="card fade-in" style={{ cursor: "pointer", transition: "all 0.2s" }}
              onClick={() => setExpanded(expanded === i ? null : i)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                <span className={`badge ${typeColor[idea.type] || "badge-neutral"}`}>{idea.type}</span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <span style={{ fontSize: "11px", color: trafficColor[idea.estimatedTraffic] }}>▲ {idea.estimatedTraffic} Traffic</span>
                  <span style={{ fontSize: "11px", color: diffColor[idea.difficulty] }}>⬡ {idea.difficulty}</span>
                </div>
              </div>
              <div style={{ fontWeight: 600, fontSize: "14px", color: "var(--text)", marginBottom: "6px", lineHeight: 1.4 }}>{idea.title}</div>
              <div style={{ fontSize: "12.5px", color: "var(--text-3)", marginBottom: "10px" }}>{idea.angle}</div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {idea.keywords?.map((kw, j) => <span key={j} className="chip">{kw}</span>)}
              </div>
              {expanded === i && idea.outline && (
                <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid var(--border)" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-3)", marginBottom: "8px" }}>Suggested Outline</div>
                  {idea.outline.map((pt, k) => (
                    <div key={k} style={{ display: "flex", gap: "8px", fontSize: "13px", color: "var(--text-2)", marginBottom: "4px" }}>
                      <span style={{ color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: "11px", marginTop: "1px" }}>{String(k + 1).padStart(2, "0")}</span> {pt}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
