import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rich } from "../src/components/markdown";
import { formulaCards } from "../src/modules/formulas/catalog";

test("公式卡的编号稳定且唯一，全部标明待复核，讲义章节与页码相符", () => {
  const ranges: Record<string, [number, number]> = {
    刚体受力分析: [6, 8],
    力系的分析与计算: [9, 13],
    轴向拉伸和压缩: [14, 20],
    剪切和挤压: [21, 23],
    扭转: [24, 28],
    梁的弯曲内力: [29, 33],
    梁的弯曲应力: [34, 38],
    梁的弯曲变形: [39, 42],
    应力状态与强度理论: [43, 47],
    组合变形: [48, 51],
    压杆稳定: [52, 55],
    平面图形的几何性质: [56, 58],
    型钢表: [59, 59],
  };
  const chapters = formulaCards.map((c) => c.chapter);
  assert.deepEqual(
    chapters.filter((chapter, i) => chapters[i - 1] !== chapter),
    Object.keys(ranges),
  );
  assert.equal(new Set(formulaCards.map((c) => c.id)).size, formulaCards.length);
  assert.equal(new Set(formulaCards.map((c) => c.prompt)).size, formulaCards.length);
  for (const card of formulaCards) {
    assert.match(card.id, /^[a-z]+(-[a-z]+)*$/);
    assert.equal(card.status, "unverified");
    assert.match(card.pages, /^\d+(–\d+)?$/);
    const [start, end = start] = card.pages.split("–").map(Number);
    const [first, last] = ranges[card.chapter];
    assert.ok(first <= start && start <= end && end <= last, card.id);
    assert.match(card.prompt, /？$/, card.id);
    assert.match(card.formula, /^\$\$\n[^$]+\n\$\$$/, card.id);
  }
});

test("逐项用阅读器渲染所有公式卡，验证行内公式与块级 KaTeX 结果", () => {
  for (const card of formulaCards) {
    for (const [field, value] of Object.entries(card)) {
      const label = [card.id, field, value].join(" / ");
      assert.ok(value.trim(), label);
      const html = renderToStaticMarkup(createElement(Rich, null, value));
      assert.doesNotMatch(html, /katex-error|\$|[\u0000-\u0008\u000b\u000c\u000e-\u001f]/, label);
      if (value.includes("$")) assert.match(html, /class="katex"/, label);
      if (field === "formula") assert.match(html, /class="katex-display"/, label);
    }
  }
});
