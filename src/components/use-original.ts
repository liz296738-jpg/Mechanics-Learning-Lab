"use client";

import { useSyncExternalStore } from "react";
import type { DrawingData } from "@/modules/content/diagrams";

export type Original = {
  figures: DrawingData[];
  solutions: DrawingData[];
  source: "教材" | "讲义";
  stem?: string;
  supplement?: string;
  transcript?: string;
};

type Index = Record<string, Original>;
const empty: Index = {};
const subscribe = () => () => {};
const server = () => empty;
let index: Index | undefined;

// Static pages hydrate against the normal catalogue. Only the loopback preview
// supplies the read-only manifest. Never use imported question fields as URLs.
function snapshot(): Index {
  if (index) return index;
  if (location.hostname !== "127.0.0.1") return empty;
  const raw = document.getElementById("mll-originals")?.textContent;
  index = raw ? (JSON.parse(raw) as Index) : empty;
  return index;
}

export function useOriginalIndex() {
  return useSyncExternalStore(subscribe, snapshot, server);
}

export function useOriginal(id?: string): Original | undefined {
  const rows = useOriginalIndex();
  return id && Object.hasOwn(rows, id) ? rows[id] : undefined;
}
