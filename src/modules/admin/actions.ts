import type { Snapshot } from "@/data/snapshot";
import { parseQuestionImport } from "@/modules/content";

export function removeDraft(s: Snapshot, id: string): Snapshot {
  return { ...s, imports: s.imports.filter((i) => i.status !== "pending" || i.question.id !== id) };
}

export function amendDraft(s: Snapshot, id: string, input: unknown): Snapshot {
  const existing = s.imports.find((i) => i.question.id === id);
  if (!existing || existing.status !== "pending") throw new Error("只能修改未试用的待审题。");
  const [question] = parseQuestionImport({ schemaVersion: 1, questions: [input] });
  if (question.id !== id) throw new Error("草稿编号不能更改，请保留 " + id + "。");
  return { ...s, imports: s.imports.map((i) => (i === existing ? { ...i, question } : i)) };
}
