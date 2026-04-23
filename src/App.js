import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import BlogGenerator from "./pages/BlogGenerator";
import SeoAnalyzer from "./pages/SeoAnalyzer";
import MarketingCopy from "./pages/MarketingCopy";
import ContentIdeas from "./pages/ContentIdeas";
import KeywordResearch from "./pages/KeywordResearch";
import ContentCalendar from "./pages/ContentCalendar";
import BrandVoice from "./pages/BrandVoice";
import ContentRewriter from "./pages/ContentRewriter";
import MetaGenerator from "./pages/MetaGenerator";
import "./styles/global.css";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1a1a24",
            color: "#e8e8f0",
            border: "1px solid #2a2a3a",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "13.5px",
          },
        }}
      />
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/blog" element={<BlogGenerator />} />
          <Route path="/seo" element={<SeoAnalyzer />} />
          <Route path="/marketing" element={<MarketingCopy />} />
          <Route path="/ideas" element={<ContentIdeas />} />
          <Route path="/keywords" element={<KeywordResearch />} />
          <Route path="/calendar" element={<ContentCalendar />} />
          <Route path="/brand-voice" element={<BrandVoice />} />
          <Route path="/rewriter" element={<ContentRewriter />} />
          <Route path="/meta" element={<MetaGenerator />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
