"use client";
import { useMemo, useSyncExternalStore } from "react";
import { dailyKey, localDay, readDay, addActivity } from "./daily";

const changed = "mechanics:daily-change";
let fallback: string | null = null;
function load() {
  if (fallback !== null) return fallback;
  try {
    return localStorage.getItem(dailyKey);
  } catch {
    return null;
  }
}

export function noteActivity(kind: Parameters<typeof addActivity>[1], id: string) {
  const day = localDay(new Date());
  const state = readDay(day, load());
  const next = addActivity(state, kind, id);
  if (next === state) return;
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(dailyKey, raw);
    fallback = null;
  } catch {
    fallback = raw;
  }
  window.dispatchEvent(new Event(changed));
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === dailyKey) {
      fallback = null;
      notify();
    }
  };
  const timer = window.setInterval(notify, 30000);
  window.addEventListener("storage", onStorage);
  window.addEventListener(changed, notify);
  window.addEventListener("focus", notify);
  document.addEventListener("visibilitychange", notify);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changed, notify);
    window.removeEventListener("focus", notify);
    document.removeEventListener("visibilitychange", notify);
  };
}

// Use a primitive snapshot to avoid re-rendering on an unchanged timer tick.
function snapshot() {
  return localDay(new Date()) + (fallback === null ? "|" : "!") + (load() ?? "");
}
export function useDaily() {
  const value = useSyncExternalStore(subscribe, snapshot, () => "");
  return useMemo(
    () => ({ ...readDay(value.slice(0, 10), value.slice(11)), temporary: value[10] === "!" }),
    [value],
  );
}
