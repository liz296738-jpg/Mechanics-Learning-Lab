import test from "node:test";
import assert from "node:assert/strict";
import { readDay, addActivity, localDay } from "../src/modules/study/daily";
import { studyPlan } from "../src/modules/course/home-plan";
import { patterns } from "../src/modules/content/patterns";
import {
  emptyLearning,
  completeTopic,
  visitTopic,
  submit,
  addMistake,
  isObjective,
} from "../src/modules/learning";
import { catalog } from "../src/modules/content";

const date = new Date(2026, 7, 6, 23, 58);
const today = readDay(localDay(date), null);
const tomorrow = new Date(2026, 7, 7, 0, 2);
const ts = date.toISOString();

test("日任务按本地日期切换，复习记录去重，最近访问跨日保留", () => {
  let state = today;
  for (const kind of ["topics", "cards", "recent"] as const) {
    state = addActivity(state, kind, "a");
    state = addActivity(state, kind, "a");
    assert.deepEqual(state[kind], ["a"]);
  }
  state = addActivity(state, "recent", "b");
  const reset = readDay(localDay(tomorrow), JSON.stringify(state));
  assert.deepEqual(reset, { day: "2026-08-07", cards: [], topics: [], recent: ["b", "a"] });
  assert.deepEqual(readDay(today.day, "{broken"), today);
});

test("已提交的必做题按题号计入进度，跨日可重练，拓展题不计入", () => {
  const q = patterns.find((r) => r.question.type === "single")!.question;
  const other = catalog.questions.find((q) => q.id === "select-base-01")!;
  let state = submit(emptyLearning(), q, q.answer, "one", ts);
  state = submit(state, q, q.answer, "two", ts);
  state = submit(state, other, other.answer, "three", ts);
  const plan = studyPlan(state, today);
  assert.deepEqual([plan.answered, plan.today, plan.batch.length], [1, 1, 4]);
  assert.ok(!plan.batch.includes(q.id));
  const later = studyPlan(state, readDay(localDay(tomorrow), null));
  assert.deepEqual([later.answered, later.today, later.batch.length], [1, 0, 5]);
  for (const id of plan.batch) {
    const n = patterns.find((r) => r.id === id)!.question;
    state = submit(state, n, isObjective(n) ? n.answer : [], id, ts);
  }
  assert.equal(studyPlan(state, today).batch.length, 0);
});

test("最近章节、下一节和每日练习随学习记录变化，无历史时从导学开始", () => {
  const initial = studyPlan(emptyLearning(), today);
  assert.equal(initial.next.id, "conventions");
  assert.equal(initial.preview.length, 3);
  const q = patterns.find((r) => r.question.type === "single")!;
  const current = q.question.topicIds[0];
  const history = addActivity(today, "recent", "normal-force");
  const state = visitTopic(emptyLearning(), current);
  const plan = studyPlan(state, history);
  assert.equal(plan.last?.id, current);
  assert.equal(plan.toLearn.id, current);
  assert.ok(plan.quick[0].row.question.topicIds.includes(current));
  assert.ok(plan.quick.every((r) => isObjective(r.row.question)));
  assert.equal(plan.preview[1].href, "/topics/normal-force");
  assert.equal(new Set(plan.preview.map((p) => p.chapter.id)).size, 3);
  assert.notEqual(studyPlan(completeTopic(state, current), history).toLearn.id, current);
  const wrong = addMistake(emptyLearning(), q.id, ts);
  assert.equal(studyPlan(wrong, today).quick[0].row.id, q.id);
  const complete = { ...state, completed: catalog.topics.map((t) => t.id) };
  assert.notEqual(studyPlan(complete, addActivity(history, "topics", current)).toLearn.id, current);
});
