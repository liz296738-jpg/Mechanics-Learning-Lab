import { z } from "zod";

const id = z
  .string()
  .max(128)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/)
  .refine((key) => !Object.hasOwn(Object.prototype, key) && key !== "prototype");
const timestamp = z.iso.datetime({ offset: true });
const uniqueIds = z.array(id).refine((ids) => new Set(ids).size === ids.length);
const mistakeSchema = z.strictObject({
  count: z.int().nonnegative(),
  mastered: z.boolean(),
  at: timestamp,
});

// 客观题判分与主观题自评分别保存。两者都为空表示已作答、未自评。
export const attemptSchema = z
  .strictObject({
    id,
    questionId: id,
    questionVersion: z.int().positive(),
    answer: z.array(z.string().max(10_000)).max(8),
    at: timestamp,
    correct: z.boolean().nullable(),
    selfRated: z.boolean().nullable(),
  })
  .refine(({ answer, correct, selfRated }) =>
    correct === null
      ? answer.length <= 1
      : selfRated === null &&
        answer.length > 0 &&
        answer.every((x) => /^[A-H]$/.test(x)) &&
        new Set(answer).size === answer.length,
  );

export const learningSchema = z
  .strictObject({
    attempts: z
      .array(attemptSchema)
      .refine((rows) => new Set(rows.map((a) => a.id)).size === rows.length),
    mistakes: z.record(id, mistakeSchema),
    favorites: uniqueIds,
    completed: uniqueIds,
    lastTopicId: id.nullable(),
  })
  .refine(({ attempts, mistakes }) => {
    const counts = new Map<string, number>();
    for (const row of attempts) {
      if ((row.correct ?? row.selfRated) === false) {
        counts.set(row.questionId, (counts.get(row.questionId) ?? 0) + 1);
      }
    }
    for (const [key, entry] of Object.entries(mistakes)) {
      if (entry.count !== (counts.get(key) ?? 0)) return false;
      counts.delete(key);
    }
    return counts.size === 0;
  }, "错题次数与作答记录不一致");

export type Attempt = z.infer<typeof attemptSchema>;
export type LearningState = z.infer<typeof learningSchema>;

export function emptyLearning(): LearningState {
  return { attempts: [], mistakes: {}, favorites: [], completed: [], lastTopicId: null };
}

export function visitTopic(state: LearningState, topicId: string): LearningState {
  return state.lastTopicId === topicId ? state : { ...state, lastTopicId: id.parse(topicId) };
}

export function completeTopic(state: LearningState, topicId: string): LearningState {
  if (state.completed.includes(topicId)) return state;
  return { ...state, completed: [...state.completed, id.parse(topicId)] };
}

export function toggleFavorite(state: LearningState, questionId: string): LearningState {
  const favorites = state.favorites.includes(questionId)
    ? state.favorites.filter((key) => key !== questionId)
    : [...state.favorites, id.parse(questionId)];
  return { ...state, favorites };
}

function updateMistake(
  state: LearningState,
  key: string,
  entry: z.infer<typeof mistakeSchema>,
): LearningState {
  return { ...state, mistakes: { ...state.mistakes, [key]: entry } };
}

export function setMastered(state: LearningState, questionId: string, mastered: boolean): LearningState {
  const entry = state.mistakes[id.parse(questionId)];
  if (!entry || entry.mastered === mastered) return state;
  return updateMistake(state, questionId, { ...entry, mastered });
}

// 手动加入只设置待复习状态，不虚构一次错误作答。
export function addMistake(state: LearningState, questionId: string, at: string): LearningState {
  const entry = state.mistakes[id.parse(questionId)];
  if (entry && !entry.mastered) return state;
  return updateMistake(state, questionId, {
    count: entry?.count ?? 0,
    mastered: false,
    at: timestamp.parse(at),
  });
}

export function recordResult(
  state: LearningState,
  attempt: Attempt,
  hasNewerResult = false,
): LearningState {
  const { questionId, at, correct, selfRated } = attempt;
  const result = correct ?? selfRated;
  if (result === null) return state;
  const previous = state.mistakes[questionId];
  // 补评旧作答只追记错题次数，不覆盖重练后的掌握状态。
  if (result) return hasNewerResult ? state : setMastered(state, questionId, true);
  return updateMistake(state, questionId, {
    count: (previous?.count ?? 0) + 1,
    mastered: hasNewerResult && (previous?.mastered ?? true),
    at: previous && Date.parse(previous.at) > Date.parse(at) ? previous.at : at,
  });
}
