import assert from "node:assert/strict";
import test from "node:test";
import {
  availableQuestions,
  decodeSnapshot,
  initialSnapshot,
  type Snapshot,
} from "../src/data/snapshot";
import { catalog } from "../src/modules/content";
import { toggleFavorite } from "../src/modules/learning";
import {
  beginRun,
  recordAnswer,
  reviewItem,
  stageQuestions,
  updateLearning,
} from "../src/modules/study/actions";

const at = "2026-01-10T01:02:03.000Z";
const runId = "36964de7-2693-4234-b15f-9ee895c7b931";
const firstId = "1b1255bb-d53e-44f4-bcb3-f4cbca248ff5";
const secondId = "50e2f847-f1c6-4e57-b5e1-6c153a6979be";
const [first, second] = catalog.questions.filter((q) => q.type === "single" || q.type === "boolean");
const imported = { ...first, id: "study-import", version: 3, answer: ["A"] };
const batch = { schemaVersion: 1, questions: [imported] };
const reload = (snapshot: Snapshot) => decodeSnapshot(JSON.stringify(snapshot));
const visible = (s: Snapshot) => availableQuestions(s.imports).some((q) => q.id === imported.id);

function inProgress() {
  const started = beginRun(initialSnapshot(), runId, [first.id, second.id]);
  return recordAnswer(started, first.id, first.answer, firstId, at, runId);
}

test("整批导入待审，复核试用后才可练习，重复导入不改变原记录", () => {
  const initial = initialSnapshot();
  const pending = stageQuestions(initial, batch);
  assert.deepEqual(initial.imports, []);
  assert.deepEqual(pending.imports, [{ question: imported, status: "pending" }]);
  assert.deepEqual(reload(pending), pending);
  assert.equal(visible(pending), false);
  assert.throws(() => beginRun(pending, runId, [imported.id]));
  assert.throws(() => recordAnswer(pending, imported.id, ["A"], firstId, at));
  assert.throws(() => stageQuestions(pending, batch));
  const trial = reviewItem(pending, imported.id, "trial");
  assert.equal(visible(trial), true);
  assert.equal(visible(pending), false);
  assert.deepEqual(trial.learning, initial.learning);
  assert.deepEqual(reload(trial), trial);
});

test("撤回取消关联练习，刷新后保留历史作答、原版本、收藏和错题", () => {
  const trial = reviewItem(stageQuestions(initialSnapshot(), batch), imported.id, "trial");
  const started = beginRun(trial, runId, [imported.id, first.id], imported.topicIds[0]);
  assert.deepEqual(started.learning.completed, [imported.topicIds[0]]);
  const submitted = recordAnswer(started, imported.id, ["B"], firstId, at, runId);
  const saved = updateLearning((s) => toggleFavorite(s, imported.id))(submitted);
  const withdrawn = reload(reviewItem(saved, imported.id, "withdrawn"));
  assert.equal(withdrawn.run, null);
  assert.equal(visible(withdrawn), false);
  assert.deepEqual(withdrawn.learning, saved.learning);
  assert.equal(withdrawn.learning.attempts[0].questionVersion, imported.version);
  assert.deepEqual(withdrawn.learning.favorites, [imported.id]);
  assert.deepEqual(withdrawn.learning.mistakes[imported.id], { count: 1, mastered: false, at });
  assert.throws(() => recordAnswer(withdrawn, imported.id, ["A"], secondId, at));
  assert.throws(() => stageQuestions(withdrawn, batch));

  const unrelated = beginRun(trial, runId, [first.id]);
  assert.deepEqual(reviewItem(unrelated, imported.id, "withdrawn").run, unrelated.run);
});

test("练习只按当前轮次和顺序前进，刷新可续答，旧页面不能重复交卷", () => {
  const initial = initialSnapshot();
  assert.throws(() => beginRun(initial, runId, []));
  assert.throws(() => beginRun(initial, runId, ["missing"]));
  assert.throws(() => beginRun(initial, runId, [first.id, first.id]));
  const started = beginRun(initial, runId, [first.id, second.id]);
  assert.throws(() => recordAnswer(started, first.id, first.answer, firstId, at, secondId));
  assert.throws(() => recordAnswer(started, second.id, second.answer, firstId, at, runId));
  assert.throws(() => recordAnswer(started, first.id, [], firstId, at, runId));
  assert.deepEqual(started.run?.submitted, []);
  const progress = reload(inProgress());
  assert.deepEqual(progress.run?.submitted, [firstId]);
  assert.throws(() => recordAnswer(progress, first.id, first.answer, secondId, at, runId));
  const finished = recordAnswer(progress, second.id, second.answer, secondId, at, runId);
  assert.deepEqual(finished.run?.submitted, [firstId, secondId]);
  assert.deepEqual(
    finished.learning.attempts.map((a) => a.id),
    [firstId, secondId],
  );
  assert.throws(() => recordAnswer(finished, second.id, second.answer, secondId, at, runId));
  assert.deepEqual(reload(finished), finished);
});

test("下一题复用上一题的作答编号时不能跳过当前题", () => {
  const progress = inProgress();
  assert.throws(() => recordAnswer(progress, second.id, second.answer, firstId, at, runId));
  assert.deepEqual(progress.run?.submitted, [firstId]);
  assert.equal(progress.learning.attempts.length, 1);
});

test("单独作答不推进正在进行的练习，无变化的学习更新保留原快照", () => {
  const progress = inProgress();
  const separate = recordAnswer(progress, second.id, second.answer, secondId, at);
  assert.deepEqual(separate.run, progress.run);
  assert.equal(separate.learning.attempts.length, 2);
  assert.equal(updateLearning((state) => state)(separate), separate);
  assert.deepEqual(reload(separate), separate);
});

test("快照拒绝截断文本、未知版本、伪造审核状态、冲突编号和无效关联", () => {
  const initial = initialSnapshot();
  const item = { question: imported, status: "trial" };
  assert.deepEqual(reload(initial), initial);
  assert.throws(() => decodeSnapshot('{"version":1,'));
  for (const malformed of [
    null,
    { ...initial, version: 2 },
    { ...initial, admin: true },
    { ...initial, imports: [{ ...item, status: "published" }] },
    { ...initial, imports: [item, item] },
    { ...initial, imports: [{ ...item, question: { ...imported, topicIds: ["missing"] } }] },
    ...[first.id, catalog.topics[0].id, catalog.papers[0].id].map((id) => ({
      ...initial,
      imports: [{ ...item, question: { ...imported, id } }],
    })),
  ])
    assert.throws(() => decodeSnapshot(JSON.stringify(malformed)));
});

test("快照拒绝不存在的题目、缺失或错位的作答及超出题数的进度", () => {
  const progress = inProgress();
  const run = progress.run!;
  for (const patch of [
    { id: "not-a-uuid" },
    { ids: [] },
    { ids: [first.id, "missing"] },
    { ids: [first.id, first.id] },
    { submitted: [secondId] },
    { ids: [second.id, first.id] },
    { ids: [first.id], submitted: [firstId, firstId] },
  ])
    assert.throws(() => reload({ ...progress, run: { ...run, ...patch } }), JSON.stringify(patch));
  const learning = progress.learning;
  const attempts = [{ ...learning.attempts[0], questionVersion: first.version + 1 }];
  assert.throws(() => reload({ ...progress, learning: { ...learning, attempts } }));
  const pending = stageQuestions(progress, batch);
  assert.throws(() => reload({ ...pending, run: { ...run, ids: [first.id, imported.id] } }));
});
