import { recallSchema, type Recall } from "./deck";

export const recallKey = "mechanics:formulas:v1";

export function readRecall(storage: Pick<Storage, "getItem">): Recall {
  const raw = storage.getItem(recallKey);
  return raw === null ? { current: null, ratings: {} } : recallSchema.parse(JSON.parse(raw));
}

export function writeRecall(storage: Pick<Storage, "setItem">, state: Recall) {
  storage.setItem(recallKey, JSON.stringify(state));
}
