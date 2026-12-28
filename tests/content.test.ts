import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rich } from "../src/components/markdown";
import {
  catalog,
  parseQuestionImport,
  questionSchema,
  questionTypeLabels,
  topicBatchSchema,
  topicSchema,
} from "../src/modules/content";

const example: unknown = JSON.parse(readFileSync("public/examples/questions.json", "utf8"));
const batch = (...questions: unknown[]) => ({ schemaVersion: 1, questions });
const sample = { ...catalog.questions[0], id: "sample" };
const topicExample = topicBatchSchema.parse(
  JSON.parse(readFileSync("public/examples/topics.json", "utf8")),
);

test("目录唯一、关联闭合，所有知识点均有例题和可用练习", () => {
  const { chapters, topics, questions, papers } = catalog;
  const rows = [...chapters, ...topics, ...questions, ...papers];
  assert.equal(new Set(rows.map(({ id }) => id)).size, rows.length);
  for (const chapter of chapters) assert.ok(topics.some((t) => t.chapterId === chapter.id));
  for (const topic of topics) {
    assert.deepEqual(topicSchema.parse(topic), topic);
    assert.ok(chapters.some((c) => c.id === topic.chapterId));
    assert.ok(questions.some((q) => q.topicIds.includes(topic.id)));
  }
  for (const question of questions) {
    assert.deepEqual(questionSchema.parse(question), question);
    assert.ok(question.topicIds.every((id) => topics.some((t) => t.id === id)));
  }
  assert.deepEqual(new Set(questions.map((q) => q.type)), new Set(Object.keys(questionTypeLabels)));
});

test("按历史卷次保留科目代码和核验备注，不把演示题当作真题", () => {
  const { papers } = catalog;
  assert.equal(papers.length, 16);
  assert.equal(papers.filter((p) => p.year === 2011 && p.code === "830").length, 2);
  assert.ok(papers.every((p) => p.status === "unverified" && p.questionIds.length === 0));
  assert.match(papers.find((p) => p.year === 2014 && p.section === "A")!.note, /裁缺/);
});

test("卷次索引逐卷核对总题数，六类题数与清单一致，空数不另计", () => {
  const { papers } = catalog;
  const totals = { 填空: 88, 选择: 92, 判断: 10, 作图: 24, 计算: 77, 证明: 1 };
  for (const paper of papers) {
    assert.deepEqual(Object.keys(paper.counts).sort(), Object.keys(totals).sort());
    const counts = Object.values(paper.counts);
    assert.ok(counts.every((n) => Number.isInteger(n) && n >= 0));
    assert.equal(
      counts.reduce((sum, n) => sum + n, 0),
      paper.total,
      paper.id,
    );
  }
  for (const [type, total] of Object.entries(totals)) {
    assert.equal(
      papers.reduce((sum, p) => sum + p.counts[type], 0),
      total,
      type,
    );
  }
  assert.deepEqual(
    papers.filter((p) => p.counts.判断 > 0).map((p) => p.year),
    [2012, 2012],
  );
  assert.deepEqual(
    papers.filter((p) => p.counts.证明 > 0).map((p) => p.id),
    ["swust-819-2015a"],
  );
  assert.deepEqual(papers.find((p) => p.year === 2022)?.counts, {
    填空: 3,
    选择: 5,
    判断: 0,
    作图: 2,
    计算: 5,
    证明: 0,
  });
});

test("可下载示例能按版本整体解析，重复导入及跨类型占用编号均失败", () => {
  const parsed = parseQuestionImport(example);
  assert.equal(parsed.length, 2);
  assert.throws(() => parseQuestionImport(example, [parsed[1].id]), /第 2 题.*已存在/);
  assert.throws(() => parseQuestionImport(batch(sample, sample)), /第 2 题.*重复/);
  for (const id of [catalog.questions[0].id, catalog.topics[0].id, catalog.papers[0].id]) {
    assert.throws(() => parseQuestionImport(batch({ ...sample, id })), /已存在/);
  }
  assert.throws(
    () => parseQuestionImport(batch(sample, { ...sample, id: "other", topicIds: ["unknown"] })),
    /第 2 题.*知识点/,
  );
});

test("知识点交稿示例使用有效章节，拒绝缺适用条件或重复编号的离线稿", () => {
  const [topic] = topicExample.topics;
  assert.ok(catalog.chapters.some((c) => c.id === topic.chapterId));
  assert.equal(topicSchema.safeParse({ ...topic, condition: " " }).success, false);
  assert.equal(topicBatchSchema.safeParse({ ...topicExample, topics: [topic, topic] }).success, false);
  assert.throws(() => parseQuestionImport(topicExample), /导入格式错误/);
});

test("拒绝未声明字段、原型键、无效版本、重复标签及越界分值", () => {
  for (const input of [
    null,
    [],
    batch(),
    batch(...Array(101).fill(sample)),
    { ...batch(sample), schemaVersion: 2 },
    { ...batch(sample), published: true },
    batch({ ...sample, status: "approved" }),
  ])
    assert.throws(() => parseQuestionImport(input), /导入格式错误/);
  for (const patch of [
    ...["constructor", "__proto__", "toString", "prototype", "../a", "z".repeat(81)].map((id) => ({
      id,
    })),
    { version: 0 },
    { version: 2_147_483_648 },
    { source: "   " },
    { topicIds: [] },
    { topicIds: ["moment", "moment"] },
    { score: -1 },
    { score: 0.001 },
    { figure: "<svg/>" },
  ])
    assert.throws(() => parseQuestionImport(batch({ ...sample, ...patch })), /导入格式错误/);
});

test("判分需要字母对应有效选项，判断题顺序固定，自评题只保留一份参考答案", () => {
  for (const patch of [
    { answer: ["E"] },
    { answer: ["B", "A"] },
    { options: ["甲", "甲"] },
    { type: "multiple", answer: ["B"] },
    { type: "multiple", answer: ["B", "B"] },
    { type: "boolean", options: ["错误", "正确"] },
    { type: "short" },
    { type: "calculation", options: [], answer: ["参考解一", "参考解二"] },
  ])
    assert.throws(() => parseQuestionImport(batch({ ...sample, ...patch })), /导入格式错误/);
});

test("所有内置讲解和题目通过实际 Markdown 与 KaTeX 渲染，屏蔽内嵌 HTML 和外部图片", () => {
  const render = (children: string) => renderToStaticMarkup(createElement(Rich, null, children));
  const texts = [
    ...[...catalog.topics, ...topicExample.topics].flatMap((t) => [
      t.body,
      t.formula,
      t.condition,
      t.example,
      ...t.steps,
      t.mistake,
    ]),
    ...[...catalog.questions, ...parseQuestionImport(example)].flatMap((q) => [
      q.stem,
      ...q.options,
      ...q.answer,
      q.explanation,
    ]),
  ];
  for (const value of texts.filter((t) => t.includes("$"))) {
    const html = render(value);
    assert.match(html, /class="katex"/, value);
    assert.doesNotMatch(html, /katex-error|\$/, value);
  }
  const unsafe = render(
    "<script>alert(1)</script>\n\n![图](https://example.org/img.png)\n\n[链接](https://example.org)",
  );
  assert.doesNotMatch(unsafe, /<(script|img|a)\b|example\.org/);
});
