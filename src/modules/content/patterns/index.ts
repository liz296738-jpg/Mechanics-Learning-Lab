import type { Question } from "../schema";
import { patternName } from "../practice-labels";
import data from "./bank.json";
import order from "./order.json";
import previousOptions from "./previous-options.json";

const optionsV1 = new Map(Object.entries(previousOptions));
const courses = new Map<string, string[]>();
for (const [lesson, ids] of Object.entries(order)) {
  for (const id of ids) {
    const linked = courses.get(id) ?? [];
    linked.push(lesson);
    courses.set(id, linked);
  }
}
export const patterns = data.map(({ id, title, area, kind, group, ...fields }) => {
  const question: Question = {
    ...fields,
    id,
    version: fields.type === "single" && optionsV1.has(id) ? 2 : 1,
    aiAssisted: true,
    type: fields.type as Question["type"],
    difficulty: fields.difficulty as Question["difficulty"],
    topicIds: courses.get(id) ?? [],
    source: patternName + " · 原创训练 · " + area,
    score:
      fields.type === "calculation" || fields.type === "drawing" || fields.type === "short" ? 10 : 3,
  };
  return { id, title, area, kind, group, question };
});
export type Pattern = (typeof patterns)[number];
const byId = new Map(patterns.map((row) => [row.id, row]));
export function patternFor(id: string) {
  return byId.get(id);
}

// 仅限已登记且题意和正确字母不变的单选。重练仍通过目录取得当前版本。
export function questionAtVersion(current: Question | undefined, version: number): Question | undefined {
  if (!current || current.version === version) return current;
  if (
    version !== 1 ||
    current.version !== 2 ||
    current.type !== "single" ||
    patternFor(current.id)?.question !== current
  )
    return undefined;
  const options = optionsV1.get(current.id);
  return options && { ...current, version: 1, options: [...options] };
}

const byLesson = new Map(
  Object.entries(order).map(([lesson, ids]) => [lesson, ids.map((id) => byId.get(id)!)]),
);
export function lessonPatterns(id: string) {
  return byLesson.get(id) ?? [];
}
export function patternUrl(area: string, kind?: string) {
  return "/papers?" + new URLSearchParams({ area, ...(kind ? { kind } : {}) }).toString();
}
// 与课堂的实际出题队列共用同一份清单，整组专题链接不追加题数。
export function practiceGroups(questions: readonly Question[], lesson?: string) {
  const key = lesson ? lessonPatterns(lesson) : patterns;
  const extra = questions
    .filter((q) => (!lesson || q.topicIds.includes(lesson)) && !byId.has(q.id))
    .map((q) => q.id);
  return { key, extra, total: key.length + extra.length };
}
