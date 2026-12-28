import { archive } from "../analysis/archive";
import { groupPapers, type Occurrence } from "../analysis/model";
import links from "./links.json";
import { catalog } from "../content";

// 关联使用原卷卷次与印刷题号，同一道综合题可对应多个知识点。
export function itemKey(q: Occurrence) {
  return String(q.paper.year) + (q.paper.section ?? "") + "/" + q.number;
}
const items = new Map(groupPapers(archive).items.map((q) => [itemKey(q), q]));
const byPage = new Map(
  Object.entries(links).map(([page, keys]) => [
    Number(page),
    keys.map((key) => {
      const q = items.get(key);
      if (!q) throw new Error("请核对讲义第 " + page + " 页的真题关联 " + key);
      return q;
    }),
  ]),
);
export function relatedExams(page?: number) {
  return (page && byPage.get(page)) || [];
}
export function collectExams(pages: (number | undefined)[]) {
  return [...new Set(pages.flatMap(relatedExams))];
}

export function lessonsFor(q: Occurrence) {
  const row = items.get(itemKey(q));
  return row ? catalog.topics.filter((t) => relatedExams(t.page).includes(row)) : [];
}
