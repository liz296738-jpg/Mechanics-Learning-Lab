import type { Paper } from "../content";

export type IndexedQuestion = {
  kind: string;
  topic: string;
  points: number;
  count: number;
};

export type ExamPaper = Paper & { items: IndexedQuestion[] };
export type Occurrence = IndexedQuestion & { paper: ExamPaper };
export type Basis = "score" | "count";
export type FrequencyBasis = "year" | "paper";

export const palette: Record<string, string> = {
  计算: "#0b8a7b",
  选择: "#6192d8",
  填空: "#efad4c",
  作图: "#9380cc",
  判断: "#dd7767",
  证明: "#7196a4",
};
export const kinds = Object.keys(palette);

export function percent(value: number, total: number) {
  return total ? ((value * 100) / total).toFixed(1).replace(/\.0$/, "") + "%" : "—";
}
export function countItems(items: IndexedQuestion[]) {
  return items.reduce((sum, row) => sum + row.count, 0);
}
export function points(items: Pick<IndexedQuestion, "points">[]) {
  return items.reduce((sum, q) => sum + q.points, 0);
}
export function yearsOf(papers: Paper[]) {
  return [...new Set(papers.map((p) => p.year))].sort((a, b) => a - b);
}
export function paperLabel(paper: Paper) {
  return String(paper.year) + (paper.section ? " " + paper.section + " 卷" : " 年");
}
export function groupPapers(papers: ExamPaper[]) {
  const years = yearsOf(papers);
  const items: Occurrence[] = papers.flatMap((paper) => paper.items.map((q) => ({ ...q, paper })));
  return { papers, years, items, total: points(items) };
}
export type Sample = ReturnType<typeof groupPapers>;

export function distribution(items: IndexedQuestion[], basis: Basis) {
  const total = basis === "score" ? points(items) : countItems(items);
  const shares = kinds
    .map((kind) => {
      const rows = items.filter((q) => q.kind === kind);
      const value = basis === "score" ? points(rows) : countItems(rows);
      return { kind, value, ratio: total ? value / total : 0, label: percent(value, total) };
    })
    .filter((s) => s.value > 0);
  return { total, shares };
}

// 题型筛选只改变命中项。该范围内未出此题型的年份或试卷也必须留在分母内。
export function topicRows(sample: Sample, kind: string, basis: FrequencyBasis) {
  const groups = new Map<string, Occurrence[]>();
  for (const q of sample.items) {
    if (kind && q.kind !== kind) continue;
    const bucket = groups.get(q.topic) ?? [];
    bucket.push(q);
    groups.set(q.topic, bucket);
  }
  const base = basis === "year" ? sample.years.length : sample.papers.length;
  return Array.from(groups, ([topic, rows]) => {
    const annual = sample.years.map((year) => {
      const matches = rows.filter((q) => q.paper.year === year);
      return { year, score: points(matches), count: countItems(matches) };
    });
    const hits =
      basis === "year"
        ? annual.filter((a) => a.count > 0).length
        : new Set(rows.map((q) => q.paper.id)).size;
    return { topic, rows, annual, hits, base, frequency: percent(hits, base), score: points(rows) };
  }).sort(
    (a, b) =>
      b.hits - a.hits ||
      b.score - a.score ||
      countItems(b.rows) - countItems(a.rows) ||
      a.topic.localeCompare(b.topic, "zh"),
  );
}

export function windowYears(all: number[], range: string) {
  if (range === "all") return all;
  if (range === "last3" || range === "last5") return all.slice(range === "last3" ? -3 : -5);
  const year = Number(range);
  return all.includes(year) ? [year] : [];
}
