import test from "node:test";
import assert from "node:assert/strict";
import type { FormulaCard } from "../src/modules/formulas/catalog";
import { assess, navigate, selectCards, type Recall } from "../src/modules/formulas/deck";
import { readRecall, recallKey, writeRecall } from "../src/modules/formulas/storage";

const first: FormulaCard = {
  id: "one",
  chapter: "甲",
  title: "轴向拉力",
  prompt: "条件一",
  formula: "F / A",
  condition: "等截面",
  hint: "注意符号",
  pages: "6",
  status: "unverified",
};
const cards = [
  first,
  { ...first, id: "two", title: "测试二" },
  { ...first, id: "three", chapter: "乙" },
];
const initial: Recall = { current: null, ratings: {} };

test("卡片按顺序循环，随机不重复当前卡片，兼容空集与失效的上次位置", () => {
  assert.equal(navigate(cards, null, "prev"), "three");
  assert.equal(navigate(cards, "three", "next"), "one");
  assert.equal(navigate(cards, "missing", "next"), "two");
  assert.equal(navigate(cards, "one", "random", 0), "two");
  assert.equal(navigate(cards, "two", "random", 0.999), "one");
  assert.equal(navigate([first], "one", "random"), "one");
  assert.equal(navigate([], null, "next"), null);
  assert.equal(assess([], initial, "known"), initial);
});

test("待复习只纳入自评卡片，移出已掌握项不跳过下一张", () => {
  const review = assess(cards, initial, "review");
  const two = assess(cards, review, "review");
  const pending = selectCards(cards, two, "", true);
  assert.deepEqual(
    pending.map((card) => card.id),
    ["one", "two"],
  );
  const known = assess(pending, two, "known");
  assert.equal(known.current, "two");
  const last = selectCards(cards, known, "", true);
  assert.deepEqual(
    last.map((card) => card.id),
    ["two"],
  );
  assert.deepEqual(selectCards(cards, assess(last, known, "known"), "", true), []);
  assert.deepEqual(initial.ratings, {});
});

test("速查同时匹配章节、多个关键词、公式符号和讲义页码", () => {
  assert.deepEqual(selectCards(cards, initial, "甲", false, "  拉力  f 6 符号 "), [first]);
  assert.deepEqual(selectCards(cards, initial, "乙", false, "测试二"), []);
});

test("背诵状态独立保存并校验本地损坏数据，不能写入时上报错误", () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
  assert.deepEqual(readRecall(storage), initial);
  const state = assess(cards, initial, "known");
  writeRecall(storage, state);
  assert.deepEqual([...store.keys()], ["mechanics:formulas:v1"]);
  assert.deepEqual(readRecall(storage), state);
  store.set(recallKey, '{"current":"one","ratings":{"one":"wrong"}}');
  assert.throws(() => readRecall(storage));
  assert.throws(
    () =>
      writeRecall(
        {
          setItem: () => {
            throw new Error("quota");
          },
        },
        state,
      ),
    /quota/,
  );
});
