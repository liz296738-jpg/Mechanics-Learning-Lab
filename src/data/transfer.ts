import { retired } from "@/modules/content/retired";
import { z } from "zod";
import { catalog } from "@/modules/content";
import { questionAtVersion } from "@/modules/content/patterns";
import { formulaCards } from "@/modules/formulas/catalog";
import { recallSchema, type Recall } from "@/modules/formulas/deck";
import { recallKey } from "@/modules/formulas/storage";
import { emptyLearning, isObjective, submit, type LearningState } from "@/modules/learning";
import { storageKey } from "./browser";
import { decodeSnapshot, initialSnapshot, type Snapshot } from "./snapshot";

export const transferLimit = 5 * 1024 * 1024;
type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const questions = new Map([...catalog.questions, ...retired.values()].map((q) => [q.id, q]));
const topics = new Set(catalog.topics.map((t) => t.id));
const cards = new Set(formulaCards.map((c) => c.id));
const attemptId = z.uuid();
const packet = z.strictObject({
  format: z.literal("mechanics-learning-lab"),
  version: z.literal(1),
  learning: z.unknown(),
  run: z.unknown(),
  formulas: recallSchema,
});

function readLocal(storage: StoragePort) {
  const studyRaw = storage.getItem(storageKey);
  const recallRaw = storage.getItem(recallKey);
  const study = studyRaw === null ? initialSnapshot() : decodeSnapshot(studyRaw);
  const formulas: Recall =
    recallRaw === null ? { current: null, ratings: {} } : recallSchema.parse(JSON.parse(recallRaw));
  return { studyRaw, recallRaw, study, formulas };
}

// 导入和导出共用白名单。复用原快照的队列、错题次数、编号唯一性等约束。
function validate(raw: string) {
  if (new TextEncoder().encode(raw).length > transferLimit) throw new Error("文件过大");
  const data = packet.parse(JSON.parse(raw));
  const { learning, run } = decodeSnapshot(
    JSON.stringify({
      version: 1,
      imports: [],
      learning: data.learning,
      run: data.run,
    }),
  );
  const { formulas } = data;
  if (
    !learning.completed.every((id) => topics.has(id)) ||
    (learning.lastTopicId !== null && !topics.has(learning.lastTopicId)) ||
    !learning.favorites.every((id) => questions.has(id)) ||
    !Object.keys(learning.mistakes).every((id) => questions.has(id)) ||
    (formulas.current !== null && !cards.has(formulas.current)) ||
    !Object.keys(formulas.ratings).every((id) => cards.has(id))
  )
    throw new Error("课程或公式编号不匹配");
  for (const a of learning.attempts) {
    attemptId.parse(a.id);
    const q = questionAtVersion(questions.get(a.questionId), a.questionVersion);
    if (!q) throw new Error("题目版本不匹配");
    // 不导入自由文本。客观题按题库重算，不能仅信任文件中的正误标记。
    if (!isObjective(q) && a.answer.length) throw new Error("不支持迁移主观题原文");
    const graded = submit(emptyLearning(), q, a.answer, a.id, a.at).attempts[0];
    if (graded.correct !== a.correct) throw new Error("作答结果不一致");
  }
  return { learning, run, formulas };
}

export function exportProgress(storage: StoragePort) {
  const {
    study: { learning, run },
    formulas,
  } = readLocal(storage);
  const raw = JSON.stringify({
    format: "mechanics-learning-lab",
    version: 1,
    learning: {
      completed: learning.completed,
      lastTopicId: learning.lastTopicId,
      attempts: learning.attempts
        .filter((a) => questions.has(a.questionId))
        .map((a) => (a.correct === null ? { ...a, answer: [] } : a)),
      favorites: learning.favorites.filter((id) => questions.has(id)),
      mistakes: Object.fromEntries(
        Object.entries(learning.mistakes).filter(([id]) => questions.has(id)),
      ),
    },
    run:
      run && run.submitted.length < run.ids.length && run.ids.every((id) => questions.has(id))
        ? run
        : null,
    formulas,
  });
  validate(raw);
  return raw;
}

function mergeLearning(local: LearningState, incoming: LearningState): LearningState {
  const attempts = new Map(local.attempts.map((a) => [a.id, a]));
  const mistakes = { ...incoming.mistakes, ...local.mistakes };
  for (const a of incoming.attempts) {
    const prior = attempts.get(a.id);
    if (prior) {
      if (
        prior.questionId !== a.questionId ||
        prior.questionVersion !== a.questionVersion ||
        prior.at !== a.at ||
        prior.correct !== a.correct ||
        (prior.correct !== null && prior.answer.join() !== a.answer.join())
      ) {
        throw new Error("作答编号冲突");
      }
      if (prior.selfRated === null && a.selfRated !== null)
        attempts.set(a.id, { ...prior, selfRated: a.selfRated });
      continue;
    }
    attempts.set(a.id, a);
  }
  // 同一条记录反复迁移只计一次。掌握标记保留本机选择。
  const counts = new Map<string, number>();
  for (const a of attempts.values()) {
    if ((a.correct ?? a.selfRated) === false)
      counts.set(a.questionId, (counts.get(a.questionId) ?? 0) + 1);
  }
  for (const [id, item] of Object.entries(mistakes)) {
    const count = counts.get(id) ?? 0;
    // 同一份主观作答若本机已评对，舍弃另一份自评产生的错题，手工加入的零次错题保留。
    if (item.count > 0 && !count) delete mistakes[id];
    else mistakes[id] = { ...item, count };
  }
  return {
    attempts: [...attempts.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)),
    mistakes,
    completed: [...new Set([...local.completed, ...incoming.completed])],
    favorites: [...new Set([...local.favorites, ...incoming.favorites])],
    lastTopicId: local.lastTopicId ?? incoming.lastTopicId,
  };
}

export function previewProgress(storage: StoragePort, raw: string) {
  const incoming = validate(raw);
  const { studyRaw, recallRaw, study, formulas } = readLocal(storage);
  const learning = mergeLearning(study.learning, incoming.learning);
  const localRun = study.run;
  const next: Snapshot = {
    ...study,
    learning,
    run:
      localRun && localRun.submitted.length < localRun.ids.length
        ? localRun
        : (incoming.run ?? localRun),
  };
  const studyValue = JSON.stringify(next);
  decodeSnapshot(studyValue);
  const recallValue = JSON.stringify({
    current: formulas.current ?? incoming.formulas.current,
    ratings: { ...incoming.formulas.ratings, ...formulas.ratings },
  });
  return {
    added: learning.attempts.length - study.learning.attempts.length,
    completed: learning.completed.length,
    favorites: learning.favorites.length,
    ratings: Object.keys(incoming.formulas.ratings).filter((id) => !Object.hasOwn(formulas.ratings, id))
      .length,
    apply() {
      if (storage.getItem(storageKey) !== studyRaw || storage.getItem(recallKey) !== recallRaw)
        throw new Error("预览期间记录已更新");
      // localStorage 单键写入是原子的。先写较小的公式键，后续空间不足时还原。
      storage.setItem(recallKey, recallValue);
      try {
        storage.setItem(storageKey, studyValue);
      } catch (error) {
        if (recallRaw === null) storage.removeItem(recallKey);
        else storage.setItem(recallKey, recallRaw);
        throw error;
      }
    },
  };
}
