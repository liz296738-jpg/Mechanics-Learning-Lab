"use client";

import { useEffect, useState } from "react";
import type { Occurrence } from "../analysis/model";
import type { Preview } from "./schema";

async function read<T>(search: string, signal: AbortSignal): Promise<T> {
  if (process.env.NODE_ENV !== "development") throw new Error("本机题库未启用");
  const response = await fetch("/api/exam-preview" + search, {
    signal,
    headers: { "X-Exam-Preview": "1" },
    cache: "no-store",
    mode: "same-origin",
  });
  if (!response.ok) throw new Error("本机题解暂不可用");
  return response.json();
}

export function usePreviewAvailable() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const abort = new AbortController();
    read<{ ready: boolean }>("", abort.signal)
      .then((result) => {
        if (!abort.signal.aborted) setReady(result.ready);
      })
      .catch(() => {
        if (!abort.signal.aborted) setReady(false);
      });
    return () => abort.abort();
  }, []);
  return ready;
}

export function usePreview(q: Occurrence) {
  const [result, setResult] = useState<Preview | null>();
  const key = String(q.paper.year) + (q.paper.section ?? "");
  const search = "?paper=" + key + "&item=" + q.ordinal;
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const abort = new AbortController();
    read<Preview>(search, abort.signal)
      .then((item) => {
        if (!abort.signal.aborted) setResult(item);
      })
      .catch(() => {
        if (!abort.signal.aborted) setResult(null);
      });
    return () => abort.abort();
  }, [search]);
  return result;
}
