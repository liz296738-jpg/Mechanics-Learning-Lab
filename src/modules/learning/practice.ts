import type { Question } from "../content";
import { attemptSchema, recordResult, type LearningState } from "./state";

export function isObjective(question: Question): boolean {
  return ["single", "multiple", "boolean"].includes(question.type);
}

function grade(question: Question, answer: string[]): boolean | null {
  if (!isObjective(question)) return null;
  const valid = question.options.map((_, i) => String.fromCharCode(65 + i));
  const chosen = new Set(answer);
  if (
    !chosen.size ||
    chosen.size !== answer.length ||
    (question.type !== "multiple" && chosen.size !== 1) ||
    answer.some((key) => !valid.includes(key))
  ) {
    throw new Error("请选择有效的选项");
  }
  return chosen.size === question.answer.length && question.answer.every((key) => chosen.has(key));
}

// 作答时间和请求 ID 由调用方提供，同一请求重试不会产生多条记录。
export function submit(
  state: LearningState,
  question: Question,
  answer: string[],
  id: string,
  at: string,
): LearningState {
  if (state.attempts.some((row) => row.id === id)) return state;
  const attempt = attemptSchema.parse({
    id,
    at,
    questionId: question.id,
    questionVersion: question.version,
    answer,
    correct: grade(question, answer),
    selfRated: null,
  });
  return recordResult({ ...state, attempts: [...state.attempts, attempt] }, attempt);
}

export function rate(state: LearningState, attemptId: string, correct: boolean): LearningState {
  const index = state.attempts.findIndex((row) => row.id === attemptId);
  const previous = state.attempts[index];
  if (!previous || previous.correct !== null || previous.selfRated !== null) return state;
  const rated = { ...previous, selfRated: correct };
  const attempts = [...state.attempts];
  attempts[index] = rated;
  const hasNewerResult = attempts.some(
    (row, i) =>
      i > index && row.questionId === rated.questionId && (row.correct ?? row.selfRated) !== null,
  );
  return recordResult({ ...state, attempts }, rated, hasNewerResult);
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
