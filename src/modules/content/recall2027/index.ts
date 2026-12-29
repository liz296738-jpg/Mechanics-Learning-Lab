import type { Question } from "../schema";
import { shortItems } from "./short";
import { calculationItems } from "./calculations";

export const recallPath = "/papers/2027";
export const recallPDF = "/recall/2027/819_2027.pdf";
export const recallName = "2027 年 819 工程力学 · 考生回忆重构版";

const sections = { blank: "一", single: "二", calculation: "三" };
const labels = { blank: "填空", single: "选择", calculation: "计算" };
export const recallItems = [...shortItems, ...calculationItems].map((item) => {
  const number = item.id.split("-").at(-1);
  return {
    ...item,
    number: sections[item.type] + "·" + number,
    label: labels[item.type] + " " + number,
  };
});

export const recallGroups = (["blank", "single", "calculation"] as const).map((type) => ({
  type,
  label: labels[type],
  items: recallItems.filter((q) => q.type === type),
}));

const lookup = new Map(recallItems.map((q) => [q.id, q]));
export function recallOf(id: string) {
  return lookup.get(id);
}

// 回忆材料只进入练习目录。题量、题分、主考点频次不进入历年试卷数据集。
export const recallQuestions: Question[] = recallItems.map(
  ({ id, type, difficulty, stem, topicIds, options, answer, explanation, page, number }) => ({
    id,
    type,
    difficulty,
    stem,
    topicIds,
    options,
    answer,
    explanation,
    score: null,
    version: 1,
    aiAssisted: true,
    source: recallName + " · " + number + " · 第 " + page + " 页",
  }),
);
