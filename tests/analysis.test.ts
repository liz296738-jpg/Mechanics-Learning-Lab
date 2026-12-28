import test from "node:test";
import assert from "node:assert/strict";
import { archive, readArchive } from "../src/modules/analysis/archive";
import data from "../src/modules/analysis/items.json";
import {
  distribution,
  groupPapers,
  topicRows,
  windowYears,
  yearsOf,
} from "../src/modules/analysis/model";
import { revisionTerms } from "../src/modules/analysis/revision";
import { formulaCards } from "../src/modules/formulas/catalog";
import { selectCards } from "../src/modules/formulas/deck";

const main = archive.filter((p) => p.code === "819");
function choose(range: string) {
  const years = windowYears(yearsOf(main), range);
  return groupPapers(main.filter((p) => years.includes(p.year)));
}

test("819 最新收录 5 年与 3 年均按资料截止年计算，830 另列", () => {
  const five = choose("last5");
  assert.deepEqual(five.years, [2018, 2019, 2020, 2021, 2022]);
  assert.deepEqual([five.papers.length, five.items.length, five.total], [5, 80, 750]);
  const three = choose("last3");
  assert.deepEqual([three.papers.length, three.items.length, three.total], [3, 46, 450]);
  const other = groupPapers(archive.filter((p) => p.code === "830"));
  assert.deepEqual(
    [other.years, other.papers.length, other.items.length, other.total],
    [[2011], 2, 38, 300],
  );
});
test("按合计分值和题数使用不同分母，逐年明细可以追溯原卷页码", () => {
  const five = choose("last5");
  const scores = distribution(five.items, "score");
  const counts = distribution(five.items, "count");
  assert.deepEqual(
    scores.shares.map((s) => [s.kind, s.value, s.label]),
    [
      ["计算", 485, "64.7%"],
      ["选择", 125, "16.7%"],
      ["填空", 85, "11.3%"],
      ["作图", 55, "7.3%"],
    ],
  );
  assert.deepEqual(
    counts.shares.map((s) => [s.value, s.label]),
    [
      [25, "31.3%"],
      [27, "33.8%"],
      [20, "25%"],
      [8, "10%"],
    ],
  );
  const seventh = choose("2022").items.find((q) => q.number === "七")!;
  assert.deepEqual(
    [seventh.kind, seventh.topic, seventh.detail, seventh.points, seventh.page],
    ["计算", "压杆稳定", "节点平衡", 28, "73"],
  );
});
test("同年 A/B 两卷、同卷多题不重复计入频率，分母不跟随题型缩小", () => {
  const all = choose("all");
  assert.deepEqual(
    [all.years.length, all.papers.length, all.items.length, all.total],
    [11, 14, 254, 2100],
  );
  const annual = topicRows(all, "", "year").find((t) => t.topic === "梁变形")!;
  const byPaper = topicRows(all, "", "paper").find((t) => t.topic === "梁变形")!;
  assert.deepEqual([annual.hits, annual.base, annual.rows.length], [11, 11, 20]);
  assert.deepEqual([byPaper.hits, byPaper.base, byPaper.frequency], [13, 14, "92.9%"]);
  assert.equal(topicRows(all, "证明", "year")[0].frequency, "9.1%");
  const stability = topicRows(choose("last5"), "", "year").find((t) => t.topic === "压杆稳定")!;
  assert.deepEqual([stability.rows.length, stability.score, stability.hits], [6, 127, 5]);
});
test("年份推定卷可单独排除，未授权题面和解析不在元数据内", () => {
  assert.deepEqual(
    archive.filter((p) => p.inferred).map((p) => p.id),
    ["swust-819-2014a"],
  );
  const safe = groupPapers(main.filter((p) => !p.inferred));
  assert.deepEqual([safe.papers.length, safe.items.length, safe.total], [13, 236, 1950]);
  assert.ok(
    archive.every((p) => !p.questionIds.length && p.items.every((q) => !("stem" in q || "answer" in q))),
  );
});
test("拒绝损坏或重复的逐题索引", () => {
  const wrongScore = structuredClone(data);
  wrongScore["2022"][0][2] = 18;
  assert.throws(() => readArchive(wrongScore));
  const dupe = structuredClone(data);
  dupe["2022"][1][1] = dupe["2022"][0][1];
  assert.throws(() => readArchive(dupe));
  assert.throws(() => readArchive({ ...data, unknown: [] }));
});
test("每条考点关联的复习关键词能查到公式卡", () => {
  for (const term of Object.values(revisionTerms)) {
    assert.ok(
      selectCards(formulaCards, { ratings: {}, current: null }, "", false, term).length > 0,
      term,
    );
  }
});
