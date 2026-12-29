import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/modules/content";
import { archive } from "../src/modules/analysis/archive";
import { groupPapers } from "../src/modules/analysis/model";
import { relatedExams, collectExams, itemKey } from "../src/modules/exams/related";
import { localRequest, lookup } from "../src/modules/exams/local";
import links from "../src/modules/exams/links.json";

test("逐页覆盖导学、11 章、附录与综合复习，每页有独立练习和详细解析", () => {
  const { topics, questions, chapters } = catalog;
  assert.deepEqual(
    topics.map((t) => t.page),
    Array.from({ length: 64 }, (_, i) => i + 3),
  );
  assert.equal(chapters.length, 15);
  assert.equal(
    questions.filter((q) => !q.id.startsWith("recall-2027-") && !q.id.startsWith("pilot-")).length,
    75,
  );
  assert.equal(questions.filter((q) => q.id.startsWith("pilot-")).length, 30);
  assert.equal(questions.length, 117);
  for (const t of topics) {
    assert.ok(t.steps.length >= 2 && t.body.length > 60, t.id);
    const drill = questions.find((q) => q.id === "drill-" + t.id)!;
    assert.deepEqual(drill.topicIds, [t.id]);
    assert.notEqual(drill.stem, t.example);
    assert.ok(drill.explanation.length >= 40 && drill.answer[0].length > 0, t.id);
    assert.ok(t.source.includes("第 " + t.page + " 页"));
  }
});

test("关联真题按印刷题号查询，覆盖所有试卷，章节练习去重，不改变主考点", () => {
  const pages = catalog.topics.map((t) => t.page);
  assert.deepEqual(Object.keys(links).map(Number), pages);
  assert.deepEqual(
    pages.filter((p) => !relatedExams(p).length),
    [23, 59, 63],
  );
  const rows = collectExams(pages);
  const all = groupPapers(archive).items;
  assert.equal(rows.length, 292);
  assert.deepEqual(new Set(rows.map(itemKey)), new Set(all.map(itemKey)));
  for (const p of pages) {
    const ids = relatedExams(p).map(itemKey);
    assert.equal(ids.length, new Set(ids).size);
    assert.deepEqual(collectExams([p, p]).map(itemKey), ids);
  }
  assert.equal(itemKey(relatedExams(55)[0]), "2022/七");
  assert.deepEqual(
    archive
      .find((p) => p.year === 2012 && p.section === "B")
      ?.items.slice(0, 4)
      .map((q) => q.number),
    ["一·1", "一·2", "一·4", "一·3"],
  );
  assert.equal(all.filter((q) => q.note).length, 15);
  assert.equal(all.filter((q) => q.figurePage).length, 194);
  assert.equal(all.find((q) => itemKey(q) === "2013B/四·4")?.detail, "拉弯组合与斜撑杆稳定");
  assert.equal(all.find((q) => itemKey(q) === "2013A/四·3")?.figurePage, "22");
});

test("本机只读接口限定同源、卷次和题目范围", () => {
  const headers = new Headers({
    host: "127.0.0.1:3000",
    "sec-fetch-site": "same-origin",
    "x-exam-preview": "1",
  });
  assert.ok(localRequest(headers));
  for (const [name, value] of [
    ["host", "example.org"],
    ["origin", "http://example.org"],
    ["sec-fetch-site", "cross-site"],
    ["x-exam-preview", ""],
  ]) {
    const h = new Headers(headers);
    h.set(name, value);
    assert.ok(!localRequest(h));
  }
  assert.equal(lookup("2022", "13")?.number, "六");
  for (const [p, n] of [
    ["2022", "0"],
    ["2022", "16"],
    ["2022", "1/2"],
    ["2022A", "1"],
    ["unknown", "1"],
  ]) {
    assert.equal(lookup(p, n), undefined);
  }
});
