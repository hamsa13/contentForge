import React, { useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Download, RefreshCw } from "lucide-react";
import copy from "copy-to-clipboard";
import toast from "react-hot-toast";

export default function StreamOutput({ output, isStreaming, onReset, label = "Output" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [output]);

  const handleCopy = () => {
    copy(output);
    toast.success("Copied to clipboard!");
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${label.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  };

  return (
    <div className="output-panel">
      <div className="output-header">
        <span className="output-title">{label}</span>
        {output && (
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="btn btn-ghost btn-sm btn-icon" onClick={handleCopy} title="Copy">
              <Copy size={14} />
            </button>
            <button className="btn btn-ghost btn-sm btn-icon" onClick={handleDownload} title="Download">
              <Download size={14} />
            </button>
            {onReset && (
              <button className="btn btn-ghost btn-sm btn-icon" onClick={onReset} title="Reset">
                <RefreshCw size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="output-body" ref={ref}>
        {!output && !isStreaming && (
          <div style={{ color: "var(--text-3)", textAlign: "center", paddingTop: "60px", fontSize: "14px" }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>✦</div>
            Your generated content will appear here
          </div>
        )}
        {output && (
          <div className={`markdown-output ${isStreaming ? "streaming-cursor" : ""}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
          </div>
        )}
        {isStreaming && !output && (
          <div style={{ display: "flex", gap: "6px", alignItems: "center", color: "var(--accent)", fontSize: "13px" }}>
            <div className="skeleton" style={{ width: "60%", height: "14px" }} />
          </div>
        )}
      </div>

      {output && (
        <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--text-3)" }}>
          <span>{output.split(/\s+/).filter(Boolean).length} words</span>
          <span>{output.length} characters</span>
        </div>
      )}
    </div>
  );
}
