import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { catalog } from "../src/modules/content";
import { questionSchema } from "../src/modules/content/schema";
import { questionDrawing } from "../src/modules/content/diagrams";
import {
  recallGroups,
  recallItems,
  recallOf,
  recallPDF,
  recallQuestions,
} from "../src/modules/content/recall2027";

test("2027 版按 PDF 顺序保留全部 12 道题、关联知识点、题图与参考解析", () => {
  assert.equal(
    readFileSync("public" + recallPDF)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
  assert.deepEqual(
    recallGroups.map((g) => [g.type, g.items.length]),
    [
      ["blank", 3],
      ["single", 4],
      ["calculation", 5],
    ],
  );
  assert.deepEqual(
    recallQuestions.filter((q) => q.type === "single").map((q) => q.answer[0]),
    ["A", "B", "C", "B"],
  );
  const topics = new Set(catalog.topics.map((t) => t.id));
  assert.equal(new Set(recallItems.map((q) => q.id)).size, 12);
  for (const q of recallQuestions) {
    const item = recallOf(q.id);
    assert.ok(item && item.page >= 1 && item.page <= 5);
    assert.ok(q.source.includes("考生回忆重构版") && q.source.includes("第 " + item.page + " 页"));
    assert.ok(q.topicIds.length && q.topicIds.every((id) => topics.has(id)));
    assert.ok(q.answer.length && q.explanation.length > 40);
    assert.equal(q.score, null);
    assert.ok(questionSchema.safeParse(q).success);
    assert.equal(catalog.questions.filter((item) => item.id === q.id).length, 1);
    const image = questionDrawing(q);
    assert.ok(image && image.alt && image.width > 0 && image.height > 0);
    assert.ok(readFileSync("public" + image.src).length > 100);
  }
  for (const n of [1, 3, 4]) {
    const svg = readFileSync("public/recall/2027/solution-" + n + ".svg", "utf8");
    assert.match(svg, /<svg\b/);
    assert.doesNotMatch(svg, /<(?:script|foreignObject|image)\b|\bon[a-z]+\s*=|\bhref="(?!#)/i);
  }
});

test("回忆题无原始分值，常规练习仍须分值，历年统计保持 2011–2022 年口径", () => {
  assert.equal(questionSchema.safeParse({ ...recallQuestions[0], id: "other-question" }).success, false);
  assert.equal(catalog.papers.length, 16);
  assert.equal(
    catalog.papers.reduce((n, p) => n + p.total, 0),
    292,
  );
  assert.ok(
    catalog.papers.every((p) => p.year >= 2011 && p.year <= 2022 && !p.questionIds.some(recallOf)),
  );
});
