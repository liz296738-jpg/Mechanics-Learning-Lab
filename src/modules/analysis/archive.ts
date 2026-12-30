import { z } from "zod";
import { catalog } from "../content";
import data from "./items.json";
import { countItems, kinds, points, type ExamPaper } from "./model";

// Public aggregates only. No original question identifiers, source pages or text.
const entry = z.tuple([z.enum(kinds), z.string().min(1), z.int().positive(), z.number().positive()]);
export function readArchive(raw: unknown): ExamPaper[] {
  const records = z.record(z.string(), z.array(entry)).parse(raw);
  const result = catalog.papers.map((paper) => {
    const key = String(paper.year) + (paper.section ?? "");
    const rows = records[key] ?? [];
    const items = rows.map(([kind, topic, count, points]) => ({ kind, topic, count, points }));
    const combinations = new Set(items.map((q) => q.kind + "|" + q.topic));
    if (
      combinations.size !== items.length ||
      points(items) !== paper.score ||
      countItems(items) !== paper.total ||
      kinds.some((k) => countItems(items.filter((q) => q.kind === k)) !== paper.counts[k])
    )
      throw new Error(key + " 历史汇总信息不一致");
    return { ...paper, items };
  });
  if (Object.keys(records).length !== result.length) throw new Error("存在未知卷次");
  return result;
}
export const archive = readArchive(data);
