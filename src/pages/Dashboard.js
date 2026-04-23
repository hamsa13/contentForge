import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText, Search, Megaphone, Lightbulb,
  Key, Calendar, Mic, RefreshCw, Tags,
  TrendingUp, Zap, Target, Award
} from "lucide-react";

const TOOLS = [
  { path: "/blog", icon: FileText, label: "Blog Generator", desc: "AI-powered long-form articles & posts", color: "var(--accent)", bg: "var(--accent-dim)" },
  { path: "/seo", icon: Search, label: "SEO Analyzer", desc: "Score & optimize your content for search", color: "var(--green)", bg: "var(--green-dim)" },
  { path: "/marketing", icon: Megaphone, label: "Marketing Copy", desc: "Ads, emails, landing pages & more", color: "var(--blue)", bg: "var(--blue-dim)" },
  { path: "/ideas", icon: Lightbulb, label: "Content Ideas", desc: "Discover trending topics in your niche", color: "var(--purple)", bg: "var(--purple-dim)" },
  { path: "/keywords", icon: Key, label: "Keyword Research", desc: "Find high-value keywords & search intent", color: "var(--accent)", bg: "var(--accent-dim)" },
  { path: "/calendar", icon: Calendar, label: "Content Calendar", desc: "Plan weeks of content in seconds", color: "var(--green)", bg: "var(--green-dim)" },
  { path: "/brand-voice", icon: Mic, label: "Brand Voice", desc: "Analyze & codify your brand personality", color: "var(--blue)", bg: "var(--blue-dim)" },
  { path: "/rewriter", icon: RefreshCw, label: "Content Rewriter", desc: "Improve, simplify, or expand any text", color: "var(--purple)", bg: "var(--purple-dim)" },
  { path: "/meta", icon: Tags, label: "Meta Generator", desc: "SEO titles, descriptions & Open Graph", color: "var(--accent)", bg: "var(--accent-dim)" },
];

const STATS = [
  { icon: FileText, label: "Articles Generated", value: "0", sub: "Start creating", color: "var(--accent)", bg: "var(--accent-dim)" },
  { icon: TrendingUp, label: "SEO Analyses", value: "0", sub: "Optimize content", color: "var(--green)", bg: "var(--green-dim)" },
  { icon: Target, label: "Copy Pieces", value: "0", sub: "Convert visitors", color: "var(--blue)", bg: "var(--blue-dim)" },
  { icon: Zap, label: "AI Tokens Used", value: "0", sub: "Available", color: "var(--purple)", bg: "var(--purple-dim)" },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: "32px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "8px" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: 700, color: "var(--text)", lineHeight: 1.2 }}>
              Welcome to <span style={{ color: "var(--accent)" }}>ContentForge</span>
            </h1>
            <p style={{ color: "var(--text-2)", marginTop: "8px", fontSize: "15px" }}>
              Your all-in-one AI content platform — generate, optimize, and scale content that converts.
            </p>
          </div>
          <div className="badge badge-amber" style={{ marginTop: "6px" }}>
            <Award size={11} />
            Powered by Claude
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: "32px" }}>
        {STATS.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>
              <s.icon size={18} style={{ color: s.color }} />
            </div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Tools Grid */}
      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "20px", color: "var(--text)", marginBottom: "4px" }}>AI Tools</h2>
        <p style={{ fontSize: "13px", color: "var(--text-3)" }}>Click any tool to get started</p>
      </div>

      <div className="grid-3">
        {TOOLS.map(tool => (
          <button
            key={tool.path}
            onClick={() => navigate(tool.path)}
            style={{
              background: "var(--bg-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: "20px",
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.2s",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = tool.color.replace(")", ", 0.4)").replace("var(", "rgba(").replace(/,\s*0\.4\)/, ", 0.4)");
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.borderColor = "var(--accent-border)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: tool.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <tool.icon size={20} style={{ color: tool.color }} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: "14.5px", color: "var(--text)", marginBottom: "4px" }}>{tool.label}</div>
              <div style={{ fontSize: "12.5px", color: "var(--text-3)", lineHeight: 1.5 }}>{tool.desc}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Quick tip */}
      <div className="card card-accent" style={{ marginTop: "28px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
        <div style={{ fontSize: "20px" }}>💡</div>
        <div>
          <div style={{ fontWeight: 600, color: "var(--accent)", fontSize: "13px", marginBottom: "4px" }}>Quick Tip</div>
          <div style={{ fontSize: "13px", color: "var(--text-2)", lineHeight: 1.6 }}>
            Start with <strong style={{ color: "var(--text)" }}>Content Ideas</strong> to discover trending topics, then use the <strong style={{ color: "var(--text)" }}>Blog Generator</strong> to create content, and finally run the <strong style={{ color: "var(--text)" }}>SEO Analyzer</strong> to optimize before publishing.
          </div>
        </div>
      </div>
    </div>
  );
}
