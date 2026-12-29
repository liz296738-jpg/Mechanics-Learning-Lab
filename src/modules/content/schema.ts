import { z } from "zod";

const questionType = z.enum([
  "single",
  "multiple",
  "boolean",
  "blank",
  "short",
  "drawing",
  "calculation",
]);
const difficulty = z.enum(["easy", "medium", "hard"]);

export const questionTypeLabels = {
  single: "单选题",
  multiple: "多选题",
  boolean: "判断题",
  blank: "填空题",
  short: "简答题",
  drawing: "作图题",
  calculation: "计算题",
} as const satisfies Record<z.infer<typeof questionType>, string>;

export const difficultyLabels = {
  easy: "基础",
  medium: "进阶",
  hard: "挑战",
} as const satisfies Record<z.infer<typeof difficulty>, string>;

const identifier = z
  .string()
  .regex(
    /^[a-z][a-z0-9_-]{0,79}$/,
    "标识符须以小写字母开头，只允许小写字母、数字、下划线和短横线，最多 80 位",
  )
  .refine((key) => !Object.hasOwn(Object.prototype, key) && key !== "prototype", "禁止使用保留名称");

const text = (max: number) =>
  z.string().trim().min(1, "内容不能为空").max(max, `内容最多 ${max} 个字符`);
const unique = (items: string[]) => new Set(items).size === items.length;
const figure = z.enum(["forces", "beam", "axial", "bending"]);
const version = z.int().positive().max(2_147_483_647);

export const questionSchema = z
  .strictObject({
    id: identifier,
    version,
    aiAssisted: z.boolean().optional(),
    topicIds: z.array(identifier).min(1).max(20).refine(unique, "关联的知识点不能重复"),
    type: questionType,
    difficulty,
    score: z.number().positive().max(1000).multipleOf(0.01, "分值最多保留两位小数").nullable(),
    stem: text(4000),
    figure: figure.optional(),
    options: z.array(text(500)).max(8).refine(unique, "选项不能重复"),
    answer: z.array(text(4000)).min(1).max(8).refine(unique, "答案不能重复"),
    explanation: text(8000),
    source: text(300),
  })
  .superRefine(({ id, score, type, options, answer }, ctx) => {
    // The supplied reconstruction omits scores. Preserve the numeric requirement for ordinary imports.
    if (score === null && !/^recall-2027-(fill-[1-3]|choice-[1-4]|calc-[1-5])$/.test(id)) {
      ctx.addIssue({ code: "custom", path: ["score"], message: "练习题分值不能为空" });
    }
    const error = (field: "options" | "answer", message: string) =>
      ctx.addIssue({ code: "custom", path: [field], message });
    if (type === "single" || type === "multiple" || type === "boolean") {
      if (type === "boolean") {
        if (options.length !== 2 || options[0] !== "正确" || options[1] !== "错误") {
          error("options", "判断题的选项须依次为“正确”和“错误”");
        }
      } else if (options.length < 2) {
        error("options", "选择题至少需要两个选项");
      }
      if (type === "multiple" ? answer.length < 2 : answer.length !== 1) {
        error("answer", type === "multiple" ? "多选题至少有两个正确项" : "只能有一个正确项");
      }
      const letters = "ABCDEFGH".slice(0, options.length);
      if (answer.some((value) => value.length !== 1 || !letters.includes(value))) {
        error("answer", "请用已有选项对应的大写字母作答");
      }
    } else {
      if (options.length) error("options", "自评题不应有选项");
      if (answer.length !== 1) error("answer", "自评题填写一份完整参考答案");
    }
  });

export const topicSchema = z.strictObject({
  id: identifier,
  version,
  aiAssisted: z.boolean().optional(),
  chapterId: identifier,
  title: text(120),
  summary: text(300),
  body: text(8000),
  formula: text(1000),
  condition: text(1000),
  figure: figure.optional(),
  page: z.int().positive().optional(),
  example: text(2000),
  steps: z.array(text(2000)).min(1).max(20),
  mistake: text(1000),
  source: text(300),
});

export const importSchema = z.strictObject({
  schemaVersion: z.literal(1),
  questions: z.array(questionSchema).min(1).max(100),
});

// 知识点批次用于离线交稿检查，V0.1 后台只开放题目导入。
export const topicBatchSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    topics: z.array(topicSchema).min(1).max(100),
  })
  .refine(({ topics }) => unique(topics.map((t) => t.id)), "批次内知识点编号不能重复");

export type Question = z.infer<typeof questionSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type Difficulty = Question["difficulty"];
export type QuestionType = Question["type"];
export type Figure = z.infer<typeof figure>;

export type Chapter = { id: string; title: string; summary: string; label: string };
export type Paper = {
  id: string;
  year: number;
  code: string;
  title: string;
  section: "A" | "B" | null;
  inferred: boolean;
  source: string;
  note: string;
  total: number;
  counts: Record<string, number>;
  score: number;
  status: "unverified";
  questionIds: string[];
};

type Named = { id: string; name: string };
export type Catalog = {
  school: Named;
  subject: Named & { code: string };
  course: Named;
  chapters: Chapter[];
  topics: Topic[];
  questions: Question[];
  papers: Paper[];
};
