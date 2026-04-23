import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FileText, Search, Megaphone, Lightbulb,
  Key, Calendar, Mic, RefreshCw, Tags, ChevronRight
} from "lucide-react";

const NAV = [
  { label: "Overview", items: [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  ]},
  { label: "Content", items: [
    { path: "/blog", icon: FileText, label: "Blog Generator" },
    { path: "/ideas", icon: Lightbulb, label: "Content Ideas" },
    { path: "/rewriter", icon: RefreshCw, label: "Content Rewriter" },
    { path: "/calendar", icon: Calendar, label: "Content Calendar" },
  ]},
  { label: "SEO", items: [
    { path: "/seo", icon: Search, label: "SEO Analyzer" },
    { path: "/keywords", icon: Key, label: "Keyword Research" },
    { path: "/meta", icon: Tags, label: "Meta Generator" },
  ]},
  { label: "Marketing", items: [
    { path: "/marketing", icon: Megaphone, label: "Marketing Copy" },
    { path: "/brand-voice", icon: Mic, label: "Brand Voice" },
  ]},
];

export default function Layout({ children }) {
  const location = useLocation();
  const pageTitle = NAV.flatMap(s => s.items).find(i => i.path === location.pathname)?.label || "ContentForge";
  const [credits] = useState(72);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon">CF</div>
            <div>
              <div className="logo-text">ContentForge</div>
              <div className="logo-badge">AI PLATFORM</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(section => (
            <div key={section.label}>
              <div className="nav-section-label">{section.label}</div>
              {section.items.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                >
                  <item.icon className="nav-icon" size={16} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="credits-info">
            <div className="credits-label">API Credits Used</div>
            <div className="credits-count">{credits}%</div>
            <div className="credits-bar">
              <div className="credits-bar-fill" style={{ width: `${credits}%` }} />
            </div>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">{pageTitle}</div>
          <div className="topbar-actions">
            <span className="badge badge-green">● Connected</span>
          </div>
        </header>
        <main className="page-content fade-in">{children}</main>
      </div>
    </div>
  );
}
