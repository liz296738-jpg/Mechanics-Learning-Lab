import type { Catalog, Paper } from "../schema";
import { questions } from "./questions";
import { chapters, topics, exercises } from "../lessons";
import { recallQuestions } from "../recall2027";
import { focusedQuestions } from "../pilot";
import volumes from "./volumes.json";

const course = { id: "engineering-mechanics", name: "工程力学" };
const school = { id: "swust", name: "西南科技大学" };
const subject = { id: "swust-819", code: "819", name: course.name };

export const catalog: Catalog = {
  school,
  subject,
  course,
  chapters,
  topics,
  questions: [...questions, ...exercises, ...recallQuestions, ...focusedQuestions],
  papers: Object.values(volumes)
    .sort((a, b) => b.year - a.year)
    .map((volume): Paper => {
      const { year, code, pages, total, counts, score, inferred } = volume;
      const section = volume.section === "A" || volume.section === "B" ? volume.section : null;
      return {
        id: [school.id, code, year + (section?.toLowerCase() ?? "")].join("-"),
        year,
        code,
        section,
        total,
        counts,
        score,
        inferred,
        title: section ? course.name + " " + section + " 卷" : course.name,
        source: "《01卷次与去重》索引 · D 卷册第 " + pages + " 页",
        note: inferred
          ? "卷首年份裁缺，年份据索引推定。"
          : code !== subject.code
            ? "历史对照，科目代码为 " + code + "。"
            : section
              ? "卷别按历年试卷索引标注。"
              : "原索引未标明卷别。",
        status: "unverified",
        questionIds: [],
      };
    }),
};
