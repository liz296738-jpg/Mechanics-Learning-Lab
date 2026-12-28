import { decodeSnapshot, initialSnapshot, type StudyRepository } from "./snapshot";

export const storageKey = "mechanics:local:v1";

export const browserRepository: StudyRepository = {
  async load() {
    const raw = window.localStorage.getItem(storageKey);
    return raw === null ? initialSnapshot() : decodeSnapshot(raw);
  },
  save(snapshot) {
    window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  },
  subscribe(onChange) {
    function refresh(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) onChange();
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  },
};
