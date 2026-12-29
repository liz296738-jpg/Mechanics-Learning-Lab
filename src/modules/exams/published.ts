import { z } from "zod";
import type { ExamPaper } from "../analysis/model";
import { previewSchema } from "./schema";

export function paperKey(paper: Pick<ExamPaper, "year" | "section">) {
  return String(paper.year) + (paper.section ?? "");
}

export function paperSource(paper: ExamPaper) {
  return "/exam-papers/" + paperKey(paper) + ".json";
}

const question = previewSchema.extend({ figure: z.string(), diagram: z.string() }).strict();

export function readPaper(paper: ExamPaper, raw: unknown) {
  const key = paperKey(paper);
  const questions = z.array(question).length(paper.total).parse(raw);
  for (const [i, item] of questions.entries()) {
    const row = paper.items[i];
    const path = "/exam-papers/" + key + "/" + row.ordinal;
    if (
      item.paper !== key ||
      row.number !== item.number ||
      Boolean(item.figure) !== Boolean(row.figurePage) ||
      item.diagramMissing ||
      (item.figure && item.figure !== path + "-figure.png") ||
      (item.diagram && item.diagram !== path + "-diagram.png")
    ) {
      throw new Error("卷次、原题号或配图与索引不一致 " + key + "/" + row.ordinal);
    }
  }
  return questions;
}
