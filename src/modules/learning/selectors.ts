import type { Question } from "../content";
import type { LearningState } from "./state";

export function stats({ attempts, mistakes }: LearningState) {
  let correct = 0;
  let objective = 0;
  for (const attempt of attempts) {
    if (attempt.correct === null) continue;
    objective++;
    if (attempt.correct) correct++;
  }
  return {
    total: attempts.length,
    objective,
    correct,
    accuracy: objective ? Math.round((100 * correct) / objective) : null,
    pending: Object.values(mistakes).filter((entry) => !entry.mastered).length,
  };
}

export type PracticeFilter = {
  topicIds?: readonly string[];
  questionIds?: readonly string[];
  type?: string;
  difficulty?: string;
  status?: "answered" | "unanswered" | "wrong" | "mastered" | "favorite";
};

// 章节、年份等条件由调用方先映射为 ID。未指定表示不限，空数组表示没有匹配项。
export function filterQuestions(
  questions: readonly Question[],
  state: LearningState,
  filter: PracticeFilter = {},
): Question[] {
  const { topicIds, questionIds, type, difficulty, status } = filter;
  const topics = topicIds && new Set(topicIds);
  const ids = questionIds && new Set(questionIds);
  const answered = new Set(state.attempts.map((row) => row.questionId));
  const favorites = new Set(state.favorites);
  return questions.filter((q) => {
    if (topics && !q.topicIds.some((id) => topics.has(id))) return false;
    if (ids && !ids.has(q.id)) return false;
    if (type && q.type !== type) return false;
    if (difficulty && q.difficulty !== difficulty) return false;
    switch (status) {
      case "answered":
        return answered.has(q.id);
      case "unanswered":
        return !answered.has(q.id);
      case "wrong":
        return state.mistakes[q.id]?.mastered === false;
      case "mastered":
        return state.mistakes[q.id]?.mastered === true;
      case "favorite":
        return favorites.has(q.id);
      default:
        return true;
    }
  });
}
