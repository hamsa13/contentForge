import { useState, useRef, useCallback } from "react";
import { apiUrl, readApiError } from "../lib/api";

export function useStream() {
  const [output, setOutput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const stream = useCallback(async (endpoint, body) => {
    setOutput("");
    setError(null);
    setIsStreaming(true);

    try {
      const response = await fetch(apiUrl(`/api${endpoint}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") { setIsStreaming(false); return; }
            try {
              const { text, error } = JSON.parse(data);
              if (error) {
                setError(error);
                setIsStreaming(false);
                return;
              }
              if (text) setOutput(prev => prev + text);
            } catch {}
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsStreaming(false);
    }
  }, []);

  const reset = useCallback(() => {
    setOutput("");
    setError(null);
  }, []);

  return { output, isStreaming, error, stream, reset };
}
