import { z } from "zod";
import { catalog } from "../content";
import data from "./items.json";
import { kinds, points, type ExamPaper } from "./model";

const entry = z.tuple([
  z.enum(kinds),
  z.string().min(1),
  z.number().positive(),
  z.string().min(1),
  z.string().min(1),
  z.string().regex(/^[1-9]\d*$/),
  z.string().regex(/^(?:[1-9]\d*)?$/),
  z.string().min(1),
  z.string(),
]);

// 只含统计与关联信息。真题题面和解答通过本机适配器单独读取。
export function readArchive(raw: unknown): ExamPaper[] {
  const records = z.record(z.string(), z.array(entry)).parse(raw);
  const result = catalog.papers.map((paper) => {
    const key = String(paper.year) + (paper.section ?? "");
    const rows = records[key] ?? [];
    const items = rows.map(
      ([kind, number, points, topic, detail, page, figurePage, reference, note], i) => ({
        kind,
        number,
        points,
        topic,
        detail,
        page,
        figurePage,
        reference,
        note,
        ordinal: i + 1,
      }),
    );
    const unique = new Set(items.map((q) => q.number));
    if (
      items.length !== paper.total ||
      unique.size !== paper.total ||
      points(items) !== paper.score ||
      kinds.some((k) => items.filter((q) => q.kind === k).length !== paper.counts[k])
    ) {
      throw new Error(key + " 逐题统计与卷次清单不一致");
    }
    return { ...paper, items };
  });
  if (Object.keys(records).length !== result.length) throw new Error("存在未知卷次");
  return result;
}
export const archive = readArchive(data);
