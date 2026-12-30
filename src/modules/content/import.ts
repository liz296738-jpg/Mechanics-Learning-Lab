import { retired } from "./retired";
import { catalog } from "./demo/catalog";
import { importSchema, type Question } from "./schema";

/** 校验整批通过后才返回可供人工复核的记录。不会写入数据或授予发布权限。 */
export function parseQuestionImport(
  input: unknown,
  existingIds: string[] = [],
  topicIds = catalog.topics.map(({ id }) => id),
): Question[] {
  const parsed = importSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue.path.join(".") || "根对象";
    const message =
      issue.code === "unrecognized_keys"
        ? "包含不允许的字段"
        : /[\u4e00-\u9fff]/.test(issue.message)
          ? issue.message
          : "请检查字段、类型、数量和取值范围";
    throw new Error(`导入格式错误（${path}）${message}`);
  }
  // 知识点、题目与试卷共用 content_items.external_key 的唯一约束。
  const ids = new Set([
    ...retired.keys(),
    ...catalog.questions.map(({ id }) => id),
    ...catalog.papers.map(({ id }) => id),
    ...topicIds,
    ...existingIds,
  ]);
  const topics = new Set(topicIds);
  parsed.data.questions.forEach(({ id, topicIds: linked }, index) => {
    if (ids.has(id)) throw new Error(`第 ${index + 1} 题的编号 ${id} 重复或已存在`);
    ids.add(id);
    for (const topicId of linked) {
      if (!topics.has(topicId)) throw new Error(`第 ${index + 1} 题关联了不存在的知识点 ${topicId}`);
    }
  });
  return parsed.data.questions;
}
