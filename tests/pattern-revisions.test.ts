import assert from "node:assert/strict";
import test from "node:test";
import { storageKey } from "../src/data/browser";
import { decodeSnapshot, initialSnapshot } from "../src/data/snapshot";
import { exportProgress, previewProgress } from "../src/data/transfer";
import { patterns, questionAtVersion } from "../src/modules/content/patterns";
import optionsV1 from "../src/modules/content/patterns/previous-options.json";
import { fromAttempt } from "../src/modules/grading/preview";
import { submit } from "../src/modules/learning";
import { beginRun, recordAnswer } from "../src/modules/study/actions";

const singles = patterns.filter((r) => r.question.type === "single").map((r) => r.question);
const oldOptions = new Map(Object.entries(optionsV1));
// V0.4.4 单选按稳定题号升序排列的参考答案，保护旧记录中已保存的字母判分。
const answerKeyV1 =
  "CBCCBDDDCDBCADADCCBDDBADBBBABCADBADDCADAAACDCBAAADDBBCDBACBDACDCAACBADDABDCCCABBACCCDDBCAAACDDDC";
const [first, second] = singles;
const runId = "95f11edb-f6e3-4e99-9503-bf8160e47a2f";
const firstId = "7b86efc0-8989-4c56-88fe-227c72ee4a00";
const secondId = "93f8b654-34b8-4f8a-8d49-7b8578c3db68";
const at = "2026-12-30T03:00:00.000Z";

function storage() {
  const rows = new Map<string, string>();
  return {
    getItem: (key: string) => rows.get(key) ?? null,
    setItem: (key: string, value: string) => rows.set(key, value),
    removeItem: (key: string) => rows.delete(key),
  };
}

function legacyRun() {
  const state = beginRun(initialSnapshot(), runId, [first.id, second.id]);
  const old = { ...first, version: 1, options: oldOptions.get(first.id)! };
  const wrong = first.answer[0] === "A" ? "B" : "A";
  state.learning = submit(state.learning, old, [wrong], firstId, at);
  state.run!.submitted.push(firstId);
  return state;
}

test("仅已登记的必做题单选提供第一版选项，其他版本继续严格匹配", () => {
  assert.equal(singles.length, 96);
  assert.equal(
    [...singles]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((q) => q.answer[0])
      .join(""),
    answerKeyV1,
  );
  assert.deepEqual([...oldOptions.keys()].sort(), singles.map((q) => q.id).sort());
  for (const { question: current } of patterns) {
    assert.equal(questionAtVersion(current, current.version), current);
    assert.equal(questionAtVersion(current, 3), undefined);
    if (current.type !== "single") {
      assert.equal(current.version, 1);
      assert.equal(questionAtVersion(current, 2), undefined);
      continue;
    }
    assert.equal(current.version, 2);
    const old = questionAtVersion(current, 1);
    assert.ok(old);
    assert.equal(old.version, 1);
    assert.deepEqual(old.options, oldOptions.get(current.id));
    assert.equal(old.options.length, 4);
    assert.deepEqual(old.answer, current.answer);
  }
  assert.equal(questionAtVersion({ ...first, id: "local-example" }, 1), undefined);
  assert.equal(questionAtVersion(undefined, 1), undefined);
});

test("跨版本练习可恢复和迁移，回看旧错题保留当时选项，继续答题使用第二版", () => {
  const old = legacyRun();
  const saved = decodeSnapshot(JSON.stringify(old));
  const record = fromAttempt(firstId, saved.learning.attempts, singles, []);
  assert.ok("question" in record);
  assert.deepEqual(record.question.options, oldOptions.get(first.id));
  assert.equal(record.answer, old.learning.attempts[0].answer[0]);
  assert.ok("error" in fromAttempt(firstId, saved.learning.attempts, singles, [first.id]));
  const src = storage(),
    target = storage();
  src.setItem(storageKey, JSON.stringify(saved));
  const raw = exportProgress(src);
  previewProgress(target, raw).apply();
  const merged = decodeSnapshot(target.getItem(storageKey)!);
  assert.deepEqual(merged, old);
  const next = recordAnswer(merged, second.id, second.answer, secondId, at, runId);
  assert.deepEqual(decodeSnapshot(JSON.stringify(next)), next);
  assert.deepEqual(
    next.learning.attempts.map((a) => [a.questionVersion, a.correct]),
    [
      [1, false],
      [2, true],
    ],
  );
  assert.equal(next.learning.mistakes[first.id].count, 1);
});

test("历史兼容不允许伪造答案、未知题目版本或错位队列", () => {
  const old = legacyRun();
  const src = storage();
  src.setItem(storageKey, JSON.stringify(old));
  const raw = exportProgress(src);
  const bad = JSON.parse(raw);
  bad.learning.attempts[0].answer = first.answer;
  assert.throws(() => previewProgress(storage(), JSON.stringify(bad)), /作答结果不一致/);
  assert.throws(() =>
    previewProgress(storage(), raw.replace('"questionVersion":1', '"questionVersion":9')),
  );
  old.run!.ids.reverse();
  assert.throws(() => decodeSnapshot(JSON.stringify(old)));
});
