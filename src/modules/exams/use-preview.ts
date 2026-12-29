"use client";

import { useEffect, useState } from "react";
import type { ExamPaper, Occurrence } from "../analysis/model";
import type { Preview } from "./schema";
import { paperSource, readPaper } from "./published";

// Share one request between questions from the same volume. Failed requests can be retried.
const volumes = new Map<string, Promise<Preview[]>>();
function loadPaper(paper: ExamPaper) {
  const url = paperSource(paper);
  const saved = volumes.get(url);
  if (saved) return saved;
  const request = fetch(url, { mode: "same-origin" })
    .then(async (response) => {
      if (!response.ok) throw new Error("试卷读取失败");
      return readPaper(paper, await response.json());
    })
    .catch((error) => {
      volumes.delete(url);
      throw error;
    });
  volumes.set(url, request);
  return request;
}

export function usePreview({ paper, ordinal }: Occurrence, supplied?: Preview) {
  const [result, setResult] = useState<Preview | null>();
  useEffect(() => {
    if (supplied) return;
    let active = true;
    loadPaper(paper).then(
      (rows) => {
        if (active) setResult(rows[ordinal - 1] ?? null);
      },
      () => {
        if (active) setResult(null);
      },
    );
    return () => {
      active = false;
    };
  }, [paper, ordinal, supplied]);
  // The reader keys the question component by paper and ordinal, clearing previous answers.
  return supplied ?? result;
}
