"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface StreamState {
  content: string;
  loading: boolean;
  error: string | null;
}

export function useStreamedSummary(taskId: string | null): StreamState {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  useEffect(() => {
    // Cancel previous stream on task switch
    cancel();
    setContent("");
    setError(null);

    if (!taskId) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    (async () => {
      try {
        const res = await fetch(
          `http://localhost:4000/api/tasks/${encodeURIComponent(taskId)}/summary`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const reader = res.body?.getReader();
        if (!reader) throw new Error("No reader");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (line.startsWith("event: done")) {
              setLoading(false);
              return;
            }
            if (line.startsWith("data: ")) {
              try {
                const chunk = JSON.parse(line.slice(6));
                setContent((prev) => prev + chunk);
              } catch {
                // skip malformed
              }
            }
          }
        }
        setLoading(false);
      } catch (err: unknown) {
        if ((err as Error).name !== "AbortError") {
          setError((err as Error).message ?? "Stream error");
          setLoading(false);
        }
      }
    })();

    return cancel;
  }, [taskId, cancel]);

  return { content, loading, error };
}
