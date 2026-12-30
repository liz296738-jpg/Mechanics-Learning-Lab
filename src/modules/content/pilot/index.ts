import { questionSchema } from "../schema";
import groups from "./selected.json";
import drawings from "./selected-drawings.json";

const sets = groups.map(({ items, ...group }) => ({
  ...group,
  titles: items.map((item) => item.title),
  questions: items.map((item) => questionSchema.parse(item.question)),
}));
export const foundations = sets.find((set) => set.id === "base")!.questions;
export const focusSets = sets.filter((set) => set.id !== "base");
export type FocusSet = (typeof focusSets)[number];
export const focusedQuestions = focusSets.flatMap((set) => set.questions);
export const focusedDrawings = drawings;
const byId = new Map(focusSets.flatMap((set) => set.questions.map((q) => [q.id, set] as const)));

export function focusFor(id: string) {
  return byId.get(id);
}

export function focusUrl(set: FocusSet) {
  return "/practice?focus=" + set.id;
}

export function focusRun(ids: readonly string[]) {
  const set = ids.length ? focusFor(ids[0]) : undefined;
  return set && ids.every((id) => focusFor(id) === set) ? set : undefined;
}
