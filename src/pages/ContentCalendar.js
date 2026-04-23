import React, { useState } from "react";
import { Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { apiUrl, readApiError } from "../lib/api";

const PLATFORM_COLORS = {
  blog: "badge-blue", social: "badge-purple", email: "badge-amber",
  linkedin: "badge-blue", twitter: "badge-neutral", instagram: "badge-purple",
  youtube: "badge-red", newsletter: "badge-amber",
};

export default function ContentCalendar() {
  const [form, setForm] = useState({ brand: "", goals: "", weeks: 4, platforms: ["blog", "social"] });
  const [calendar, setCalendar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeWeek, setActiveWeek] = useState(0);

  const togglePlatform = (p) => setForm(prev => ({
    ...prev,
    platforms: prev.platforms.includes(p) ? prev.platforms.filter(x => x !== p) : [...prev.platforms, p],
  }));

  const generate = async () => {
    if (!form.brand.trim()) { toast.error("Enter your brand/company name"); return; }
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/calendar/generate"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await readApiError(res));
      const data = await res.json();
      setCalendar(data);
      toast.success("Content calendar ready!");
    } catch (e) { toast.error(e.message || "Calendar generation failed"); }
    finally { setLoading(false); }
  };

  const PLATFORMS = ["blog", "linkedin", "twitter", "instagram", "youtube", "email", "newsletter"];

  return (
    <div>
      <div className="page-header">
        <h1>Content Calendar</h1>
        <p>Plan weeks of multi-platform content in seconds</p>
      </div>

      <div className="card" style={{ marginBottom: "24px" }}>
        <div className="grid-2">
          <div className="form-group">
            <label>Brand / Company *</label>
            <input type="text" value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))}
              placeholder="e.g. Acme SaaS, Personal Brand" />
          </div>
          <div className="form-group">
            <label>Content Goals</label>
            <input type="text" value={form.goals} onChange={e => setForm(p => ({ ...p, goals: e.target.value }))}
              placeholder="e.g. increase awareness, drive signups, educate" />
          </div>
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label>Weeks to Plan</label>
            <select value={form.weeks} onChange={e => setForm(p => ({ ...p, weeks: +e.target.value }))}>
              {[2, 4, 6, 8].map(n => <option key={n} value={n}>{n} weeks</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Platforms</label>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" }}>
              {PLATFORMS.map(p => (
                <button key={p} onClick={() => togglePlatform(p)}
                  style={{
                    padding: "5px 12px", borderRadius: "20px", fontSize: "12px", cursor: "pointer",
                    border: `1px solid ${form.platforms.includes(p) ? "var(--accent-border)" : "var(--border)"}`,
                    background: form.platforms.includes(p) ? "var(--accent-dim)" : "var(--bg-3)",
                    color: form.platforms.includes(p) ? "var(--accent)" : "var(--text-2)",
                    transition: "all 0.15s", fontWeight: 500,
                  }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button className="btn btn-primary" onClick={generate} disabled={loading}>
          <Calendar size={15} />
          {loading ? "Building Calendar..." : "Generate Calendar"}
        </button>
      </div>

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: "80px", borderRadius: "10px" }} />)}
        </div>
      )}

      {calendar?.weeks && (
        <div className="fade-in">
          {/* Week tabs */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "20px", overflowX: "auto", paddingBottom: "4px" }}>
            {calendar.weeks.map((w, i) => (
              <button key={i} onClick={() => setActiveWeek(i)}
                style={{
                  padding: "8px 18px", borderRadius: "8px", cursor: "pointer", whiteSpace: "nowrap",
                  border: `1px solid ${activeWeek === i ? "var(--accent-border)" : "var(--border)"}`,
                  background: activeWeek === i ? "var(--accent-dim)" : "var(--bg-2)",
                  color: activeWeek === i ? "var(--accent)" : "var(--text-2)",
                  fontWeight: 600, fontSize: "13px", transition: "all 0.15s",
                }}>
                Week {w.week}
              </button>
            ))}
          </div>

          {/* Week content */}
          {calendar.weeks[activeWeek] && (
            <div>
              <div style={{ marginBottom: "16px" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, color: "var(--text)" }}>
                  {calendar.weeks[activeWeek].theme}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {calendar.weeks[activeWeek].posts?.map((post, i) => (
                  <div key={i} className="card card-sm" style={{ display: "grid", gridTemplateColumns: "80px 1fr auto", gap: "16px", alignItems: "start" }}>
                    <div>
                      <div style={{ fontSize: "11px", color: "var(--text-3)", marginBottom: "4px" }}>{post.day}</div>
                      <span className={`badge ${PLATFORM_COLORS[post.platform?.toLowerCase()] || "badge-neutral"}`}>{post.platform}</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "13.5px", color: "var(--text)", marginBottom: "4px" }}>{post.title}</div>
                      <div style={{ fontSize: "12.5px", color: "var(--text-2)", marginBottom: "6px" }}>{post.caption}</div>
                      {post.hashtags?.length > 0 && (
                        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                          {post.hashtags.slice(0, 4).map((h, j) => <span key={j} style={{ fontSize: "11px", color: "var(--blue)", background: "var(--blue-dim)", padding: "2px 7px", borderRadius: "10px" }}>{h}</span>)}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--accent)", background: "var(--accent-dim)", border: "1px solid var(--accent-border)", padding: "4px 10px", borderRadius: "6px", whiteSpace: "nowrap" }}>
                      {post.type}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
