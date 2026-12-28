import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "../src/modules/content";
import {
  addMistake,
  completeTopic,
  emptyLearning,
  filterQuestions,
  isObjective,
  learningSchema,
  rate,
  setMastered,
  shuffle,
  stats,
  submit,
  toggleFavorite,
  visitTopic,
} from "../src/modules/learning";

const at = "2026-01-10T01:02:03.000Z";
const later = "2026-01-11T01:02:03.000Z";
const single: Question = {
  id: "q1",
  topicIds: ["a", "b"],
  type: "single",
  stem: "测试用例",
  options: ["甲", "乙", "丙", "丁"],
  answer: ["A"],
  explanation: "测试用例",
  difficulty: "easy",
  score: 2,
  source: "test",
  version: 2,
};
const multi: Question = { ...single, id: "q2", type: "multiple", answer: ["A", "C"] };
const drawing: Question = {
  ...single,
  id: "q3",
  type: "drawing",
  difficulty: "hard",
  topicIds: ["c"],
  options: [],
  answer: ["纸上作答"],
};

test("初次使用没有虚构成绩，浏览知识点不等于完成", () => {
  const initial = emptyLearning();
  assert.deepEqual(stats(initial), { total: 0, objective: 0, correct: 0, accuracy: null, pending: 0 });
  const viewed = visitTopic(initial, "a");
  assert.equal(viewed.lastTopicId, "a");
  assert.deepEqual(viewed.completed, []);
  const done = completeTopic(completeTopic(viewed, "a"), "a");
  assert.deepEqual(done.completed, ["a"]);
  assert.deepEqual(initial, emptyLearning());
});

test("自动批改、错题重练、再次答错与掌握标记保留历史", () => {
  const initial = emptyLearning();
  const selected = ["B"];
  const wrong = submit(initial, single, selected, "attempt-1", at);
  selected[0] = "A";
  assert.deepEqual(wrong.attempts[0]?.answer, ["B"]);
  assert.equal(wrong.attempts[0]?.questionVersion, 2);
  assert.equal(wrong.attempts[0]?.correct, false);
  assert.deepEqual(wrong.mistakes.q1, { count: 1, mastered: false, at });
  assert.deepEqual(submit(wrong, single, ["B"], "attempt-1", at), wrong);
  const right = submit(wrong, single, ["A"], "attempt-2", later);
  assert.equal(right.mistakes.q1?.mastered, true);
  assert.equal(stats(right).pending, 0);
  const again = submit(right, single, ["D"], "attempt-3", later);
  assert.deepEqual(again.mistakes.q1, { count: 2, mastered: false, at: later });
  assert.deepEqual(stats(again), { total: 3, objective: 3, correct: 1, accuracy: 33, pending: 1 });
  const mastered = setMastered(again, single.id, true);
  assert.equal(stats(mastered).pending, 0);
  assert.equal(stats(setMastered(mastered, single.id, false)).pending, 1);
  assert.equal(again.mistakes.q1?.mastered, false);
  assert.equal(wrong.mistakes.q1?.count, 1);
  assert.deepEqual(initial, emptyLearning());
});

test("多选不依赖次序，漏选计错，单选多答、空选、重复项和越界选项拒绝提交", () => {
  const initial = emptyLearning();
  const right = submit(initial, multi, ["C", "A"], "a1", at);
  assert.equal(right.attempts[0]?.correct, true);
  assert.equal(right.mistakes.q2, undefined);
  assert.deepEqual(multi.answer, ["A", "C"]);
  const missed = submit(initial, multi, ["A"], "a2", at);
  assert.equal(missed.attempts[0]?.correct, false);
  assert.throws(() => submit(initial, single, ["A", "B"], "a3", at));
  assert.throws(() => submit(initial, multi, [], "a4", at));
  assert.throws(() => submit(initial, multi, ["A", "A"], "a5", at));
  assert.throws(() => submit(initial, multi, ["E"], "a6", at));
  const binary: Question = { ...single, options: ["对", "错"], type: "boolean" };
  assert.equal(submit(initial, binary, ["A"], "a7", at).attempts[0]?.correct, true);
  assert.throws(() => submit(initial, binary, ["C"], "a8", at));
  assert.deepEqual(rate(right, "a1", false), right);
});

test("主观题允许纸上作答和一次自评，手动加入错题不制造错答次数", () => {
  for (const type of ["blank", "short", "drawing", "calculation"] as const) {
    assert.equal(isObjective({ ...drawing, type }), false);
  }
  const paper = submit(emptyLearning(), drawing, [], "a1", at);
  assert.equal(paper.attempts[0]?.correct, null);
  assert.equal(paper.attempts[0]?.selfRated, null);
  assert.equal(stats(paper).accuracy, null);
  const marked = addMistake(paper, drawing.id, at);
  assert.deepEqual(marked.mistakes.q3, { count: 0, mastered: false, at });
  const rated = rate(marked, "a1", false);
  assert.equal(rated.attempts[0]?.selfRated, false);
  assert.equal(rated.mistakes.q3?.count, 1);
  assert.deepEqual(rate(rated, "a1", true), rated);
  const reviewed = rate(submit(rated, drawing, ["重新绘图"], "a2", later), "a2", true);
  assert.equal(reviewed.mistakes.q3?.mastered, true);
  assert.equal(reviewed.mistakes.q3?.count, 1);
  assert.deepEqual(stats(submit(reviewed, single, ["B"], "a3", later)), {
    total: 3,
    objective: 1,
    correct: 0,
    accuracy: 0,
    pending: 1,
  });
});

test("补评较早的纸面作答不覆盖更新一次重练的掌握状态", () => {
  const first = submit(emptyLearning(), drawing, [], "a1", at);
  const second = submit(first, drawing, [], "a2", later);
  const latestWrong = rate(rate(second, "a2", false), "a1", true);
  assert.deepEqual(latestWrong.mistakes.q3, { count: 1, mastered: false, at: later });
  const latestRight = rate(rate(second, "a2", true), "a1", false);
  assert.deepEqual(latestRight.mistakes.q3, { count: 1, mastered: true, at });
});

test("按知识点交集、年份题号、题型、难度和记录筛选，不重复同题", () => {
  const bank = [single, multi, drawing];
  const state = toggleFavorite(submit(emptyLearning(), single, ["C"], "a1", at), drawing.id);
  assert.deepEqual(filterQuestions(bank, state, { topicIds: ["a", "b"] }), [single, multi]);
  assert.deepEqual(
    filterQuestions(bank, state, { topicIds: ["a"], questionIds: [multi.id, drawing.id] }),
    [multi],
  );
  assert.deepEqual(filterQuestions(bank, state, { questionIds: [] }), []);
  assert.deepEqual(filterQuestions(bank, state, { topicIds: [] }), []);
  assert.deepEqual(filterQuestions(bank, state, { type: "drawing", difficulty: "easy" }), []);
  assert.deepEqual(filterQuestions(bank, state, { type: "", difficulty: "hard" }), [drawing]);
  assert.deepEqual(filterQuestions(bank, state, { status: "wrong" }), [single]);
  assert.deepEqual(filterQuestions(bank, state, { status: "answered" }), [single]);
  assert.deepEqual(filterQuestions(bank, state, { status: "unanswered" }), [multi, drawing]);
  assert.deepEqual(filterQuestions(bank, state, { status: "favorite" }), [drawing]);
  assert.deepEqual(toggleFavorite(state, drawing.id).favorites, []);
  const done = setMastered(state, single.id, true);
  assert.deepEqual(filterQuestions(bank, done, { status: "mastered" }), [single]);
  assert.deepEqual(filterQuestions(bank, done, { status: "wrong" }), []);
});

test("随机练习沿用同一题目，保持原题库顺序", () => {
  const bank = [single, multi, drawing];
  assert.deepEqual(
    shuffle(bank, () => 0),
    [multi, drawing, single],
  );
  assert.deepEqual(bank, [single, multi, drawing]);
  assert.deepEqual(
    shuffle([], () => 0),
    [],
  );
});

test("存储边界拒绝损坏记录、重复 ID、伪造键和无效时间", () => {
  const state = submit(emptyLearning(), single, ["C"], "a1", at);
  const roundTrip = JSON.parse(JSON.stringify(state));
  assert.deepEqual(learningSchema.parse(roundTrip), state);
  for (const bad of [
    null,
    {},
    { ...state, completed: ["a", "a"] },
    { ...state, favorites: ["constructor"] },
    { ...state, mistakes: { q1: { count: -1, mastered: false, at } } },
    { ...state, mistakes: { q1: { count: 20, mastered: false, at } } },
    { ...state, mistakes: {} },
    { ...state, attempts: [...state.attempts, ...state.attempts] },
    { ...state, attempts: [{ ...state.attempts[0], at: "bad date" }] },
    { ...state, attempts: [{ ...state.attempts[0], selfRated: true }] },
  ])
    assert.equal(learningSchema.safeParse(bad).success, false);
  assert.throws(() => addMistake(state, "__proto__", at));
  assert.throws(() => submit(state, drawing, ["长".repeat(10_001)], "a2", at));
});
