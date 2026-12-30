import assert from "node:assert/strict";
import test from "node:test";
import { storageKey } from "../src/data/browser";
import { decodeSnapshot, initialSnapshot, type Snapshot } from "../src/data/snapshot";
import { exportProgress, previewProgress, transferLimit } from "../src/data/transfer";
import { catalog } from "../src/modules/content";
import { formulaCards } from "../src/modules/formulas/catalog";
import { recallKey, readRecall } from "../src/modules/formulas/storage";
import { rate, toggleFavorite } from "../src/modules/learning";
import { beginRun, recordAnswer } from "../src/modules/study/actions";

const at = "2026-01-11T10:00:00Z";
const q = catalog.questions.find((q) => q.id === "select-base-01")!;
const open = catalog.questions.find((q) => q.type === "calculation")!;
const first = "2cf58f26-c1a9-4642-96d1-2b0016fbbe2f";
const second = "8ad376e5-f5c1-414e-8a27-dd3ac39aeb2b";
const runId = "d911dac9-377e-48e2-b124-d0df8b34e6fe";
const card = formulaCards[0].id;
class Memory {
  rows = new Map<string, string>();
  fail = false;
  getItem(key: string) {
    return this.rows.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.fail && key === storageKey) throw Error("QuotaExceededError");
    this.rows.set(key, value);
  }
  removeItem(key: string) {
    this.rows.delete(key);
  }
  get study() {
    return decodeSnapshot(this.getItem(storageKey)!);
  }
  set study(value: Snapshot) {
    this.setItem(storageKey, JSON.stringify(value));
  }
}
function source() {
  const memory = new Memory();
  let s = beginRun(initialSnapshot(), runId, [q.id, open.id], q.topicIds[0]);
  s = recordAnswer(s, q.id, ["A"], first, at, runId);
  s.learning = toggleFavorite(s.learning, q.id);
  memory.study = s;
  memory.setItem(recallKey, JSON.stringify({ current: card, ratings: { [card]: "review" } }));
  return memory;
}

test("迁移公开练习、章节、错题、掌握与公式，重复导入不重复计数", () => {
  const src = source();
  const raw = exportProgress(src);
  const target = new Memory();
  const preview = previewProgress(target, raw);
  assert.equal(preview.added, 1);
  assert.equal(preview.ratings, 1);
  assert.equal(target.rows.size, 0);
  preview.apply();
  assert.deepEqual(target.study, src.study);
  assert.deepEqual(readRecall(target), readRecall(src));
  const secondPass = previewProgress(target, raw);
  assert.equal(secondPass.added, 0);
  secondPass.apply();
  assert.deepEqual(target.study, src.study);
});

test("导出只包含公开题关联记录，管理内容、私有作答和自由文本不会进入文件", () => {
  const src = source();
  const privateQ = { ...q, id: "private-id", stem: "管理题面" };
  let s = src.study;
  s.imports.push({ question: privateQ, status: "trial" });
  s = recordAnswer(s, open.id, ["私人笔记"], second, at);
  s.learning = rate(s.learning, second, false);
  s = beginRun(s, runId, [privateQ.id, open.id]);
  s = recordAnswer(s, privateQ.id, ["A"], "90ad775a-4927-4a40-9fcb-6dfe446c8074", at, runId);
  s.learning = toggleFavorite(s.learning, privateQ.id);
  src.study = s;
  src.setItem("mechanics:exam-self:v1:local", "私有题库");
  const raw = exportProgress(src);
  assert.doesNotMatch(raw, /private-id|管理题面|私人笔记|私有题库|imports/);
  const target = new Memory();
  previewProgress(target, raw).apply();
  assert.equal(target.study.run, null);
  assert.equal(target.study.learning.attempts[1].selfRated, false);
  assert.deepEqual(target.study.learning.attempts[1].answer, []);
  assert.equal(target.study.learning.attempts.length, 2);
  assert.deepEqual(src.study.learning.attempts[1].answer, ["私人笔记"]);
});

test("合并保留本机管理草稿、同一张公式卡的自评和已掌握标记", () => {
  const target = source();
  const s = recordAnswer(target.study, q.id, ["B"], second, at);
  s.imports.push({ question: { ...q, id: "local-draft" }, status: "pending" });
  target.study = s;
  target.setItem(recallKey, JSON.stringify({ current: card, ratings: { [card]: "known" } }));
  previewProgress(target, exportProgress(source())).apply();
  assert.deepEqual(target.study, s);
  assert.equal(readRecall(target).ratings[card], "known");
  const copy = source();
  const pending = recordAnswer(copy.study, open.id, [], second, at);
  const other = source();
  copy.study = { ...pending, learning: rate(pending.learning, second, false) };
  other.study = { ...pending, learning: rate(pending.learning, second, true) };
  previewProgress(other, exportProgress(copy)).apply();
  assert.equal(other.study.learning.attempts[1].selfRated, true);
  assert.equal(other.study.learning.mistakes[open.id], undefined);
});

test("拒绝超长、损坏、伪造评分、无效引用和未知版本，损坏的本机快照不被改写", () => {
  const src = source(),
    target = new Memory();
  const raw = exportProgress(src);
  for (const bad of [
    "?",
    " ".repeat(transferLimit + 1),
    raw.replace('"version":1', '"version":2'),
    raw.replace(q.id, "unknown"),
    raw.replace(card, "invalid"),
    raw.replace(q.topicIds[0], "invalid"),
    raw.replace('"questionVersion":1', '"questionVersion":7'),
    raw.replace('["A"]', '["B"]'),
    JSON.stringify({ ...JSON.parse(raw), imports: [] }),
  ])
    assert.throws(() => previewProgress(target, bad));
  assert.equal(target.rows.size, 0);
  target.setItem(storageKey, "?");
  assert.throws(() => previewProgress(target, raw));
  assert.equal(target.getItem(storageKey), "?");
});

test("预览后发生并发修改时拒绝合并，空间不足时还原公式和学习记录", () => {
  const raw = exportProgress(source());
  const target = new Memory();
  const stale = previewProgress(target, raw);
  target.study = initialSnapshot();
  assert.throws(() => stale.apply());
  for (const existing of [false, true]) {
    if (existing) target.setItem(recallKey, JSON.stringify({ current: null, ratings: {} }));
    const before = new Map(target.rows);
    const preview = previewProgress(target, raw);
    target.fail = true;
    assert.throws(() => preview.apply());
    assert.deepEqual(target.rows, before);
  }
});
