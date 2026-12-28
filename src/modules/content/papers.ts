import type { Paper } from "./schema";

// 带前缀的键按目录顺序排列，避免对象中的数字年份被自动升序重排。
export function yearOptions(papers: Paper[], any: string) {
  return { "": any, ...Object.fromEntries(papers.map((p) => ["y" + p.year, p.year + " 年"])) };
}

export function byYear(papers: Paper[], value: string) {
  return value ? papers.filter((p) => "y" + p.year === value) : papers;
}
