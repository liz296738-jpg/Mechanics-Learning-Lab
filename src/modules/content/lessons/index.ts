import type { Chapter, Figure, Question, Topic } from "../schema";
import { foundations } from "./foundations";
import { beams } from "./beams";
import { strength } from "./strength";
import { review } from "./review";
import type { LessonDraft } from "./types";
import textbookPages from "./references.json";

const groups: [number, string, string, string, string][] = [
  [3, "fundamentals", "导学", "符号约定与力学模型", "统一单位与正向，辨明强度、刚度和稳定性"],
  [6, "statics", "01", "刚体受力分析", "从约束与受力对象画出隔离体"],
  [9, "equilibrium", "02", "力系的分析与计算", "完成力系简化，求支座反力和内铰力"],
  [14, "tension", "03", "轴向拉伸和压缩", "从轴力图算应力、伸缩与节点位移"],
  [21, "connections", "04", "剪切和挤压", "找剪切面、挤压面和焊缝有效截面"],
  [24, "torsion", "05", "扭转", "绘制扭矩图，校核圆轴强度与刚度"],
  [29, "flexure", "06", "梁的弯曲内力", "分段求剪力、弯矩及极值"],
  [34, "beam-stress", "07", "梁的弯曲应力", "计算正应力和切应力，比较危险边缘"],
  [39, "deflection", "08", "梁的弯曲变形", "由边界与连续条件求转角和挠度"],
  [43, "stress-state", "09", "应力状态与强度理论", "从一点应力求主应力和相当应力"],
  [48, "combined", "10", "组合变形", "叠加内力效应，分析拉弯、弯扭与偏心"],
  [52, "stability", "11", "压杆稳定", "判断屈曲方向和柔度，校核稳定性"],
  [56, "geometry", "附录Ⅰ", "平面图形的几何性质", "求形心、惯性矩和惯性半径"],
  [59, "profiles", "附录Ⅱ", "型钢表", "识别截面主轴，换算型钢参数"],
  [60, "recap", "综合", "综合复习与解题方法", "用条件、单位和反例复查解题过程"],
];
export const chapters: Chapter[] = groups.map(([, id, label, title, summary]) => ({
  id,
  label,
  title,
  summary,
}));

const lessons: LessonDraft[] = [...foundations, ...beams, ...strength, ...review];
const figures: Record<number, Figure> = {
  7: "forces",
  12: "beam",
  14: "axial",
  15: "axial",
  18: "axial",
  29: "bending",
};
const refs: Record<number, string> = textbookPages;
export const topics: Topic[] = lessons.map(
  ({ page, formula, id, title, summary, body, condition, example, steps, mistake }) => {
    const [, chapterId] = groups.findLast(([first]) => first <= page)!;
    const book = refs[page] ? " · 讲义所引教材第 " + refs[page] + " 页" : "";
    return {
      id,
      title,
      summary,
      body,
      condition,
      example,
      steps,
      mistake,
      version: 2,
      aiAssisted: true,
      chapterId,
      page,
      ...(figures[page] ? { figure: figures[page] } : {}),
      formula: "$$\n" + formula + "\n$$",
      source: "《精编工程力学》知识点讲义（大题精练版）第 " + page + " 页" + book,
    };
  },
);

const short = new Set([4, 5, 6, 8, 16, 17, 34, 39, 43, 52, 61, 65]);
export const exercises: Question[] = lessons.map(
  ({ id, page, exercise: [stem, answer, explanation] }) => ({
    id: "drill-" + id,
    version: 1,
    aiAssisted: true,
    topicIds: [id],
    type: short.has(page) ? "short" : "calculation",
    difficulty: page <= 10 ? "easy" : "medium",
    score: 5,
    stem,
    options: [],
    answer: [answer],
    explanation,
    source: "原创配套练习 · 对应讲义第 " + page + " 页",
  }),
);
