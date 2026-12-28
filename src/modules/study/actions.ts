import { availableQuestions, type Snapshot } from "@/data/snapshot";
import { parseQuestionImport } from "@/modules/content";
import { completeTopic, submit, type LearningState } from "@/modules/learning";

export const updateLearning =
  (fn: (s: LearningState) => LearningState) =>
  (s: Snapshot): Snapshot => {
    const learning = fn(s.learning);
    return learning === s.learning ? s : { ...s, learning };
  };

export function beginRun(s: Snapshot, id: string, ids: string[], topicId?: string): Snapshot {
  const available = new Set(availableQuestions(s.imports).map((q) => q.id));
  if (!ids.length || new Set(ids).size !== ids.length || ids.some((q) => !available.has(q)))
    throw new Error("练习题目不可用，请重新选择。");
  return {
    ...s,
    learning: topicId ? completeTopic(s.learning, topicId) : s.learning,
    run: { id, ids, submitted: [] },
  };
}

export function recordAnswer(
  s: Snapshot,
  questionId: string,
  answer: string[],
  id: string,
  at: string,
  runId?: string,
): Snapshot {
  if (s.learning.attempts.some((a) => a.id === id)) throw new Error("该次作答已经保存。");
  const q = availableQuestions(s.imports).find((q) => q.id === questionId);
  if (!q) throw new Error("该题已撤回，请重新选择练习。");
  let run = s.run;
  if (runId) {
    if (!run || run.id !== runId || run.ids[run.submitted.length] !== questionId)
      throw new Error("本轮作答已更新，请重新打开练习。");
    run = { ...run, submitted: [...run.submitted, id] };
  }
  return { ...s, learning: submit(s.learning, q, answer, id, at), run };
}

export function stageQuestions(s: Snapshot, input: unknown): Snapshot {
  const ids = s.imports.map((i) => i.question.id);
  const rows = parseQuestionImport(input, ids);
  return {
    ...s,
    imports: [...rows.map((question) => ({ question, status: "pending" as const })), ...s.imports],
  };
}

export function reviewItem(s: Snapshot, id: string, status: "trial" | "withdrawn"): Snapshot {
  const item = s.imports.find((i) => i.question.id === id);
  if (!item || item.status === status || (status === "withdrawn" && item.status !== "trial")) return s;
  const imports = s.imports.map((i) => (i.question.id === id ? { ...i, status } : i));
  const cancel = status !== "trial" && s.run?.ids.includes(id);
  return { ...s, imports, run: cancel ? null : s.run };
}
