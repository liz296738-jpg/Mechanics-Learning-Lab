import test from "node:test";
import assert from "node:assert/strict";
import { catalog } from "../src/modules/content";
import { type Attempt } from "../src/modules/learning";
import { fromAttempt, looksSensitive, previewPayload } from "../src/modules/grading/preview";

const q = catalog.questions.find((row) => row.type === "calculation")!;
const saved: Attempt = {
  id: "a1",
  at: "2026-01-01T00:00:00.000Z",
  questionId: q.id,
  questionVersion: q.version,
  answer: ["列平衡方程"],
  correct: null,
  selfRated: false,
};

test("只读取匹配版本的指定作答，纸上作答保持空白", () => {
  const rows = [saved, { ...saved, id: "a2", answer: [] }];
  assert.deepEqual(fromAttempt("a1", rows, [q], []), { question: q, answer: "列平衡方程" });
  assert.deepEqual(fromAttempt("a2", rows, [q], []), { question: q, answer: "" });
  assert.deepEqual(fromAttempt("a1", [{ ...saved, answer: ["A", "C"] }], [q], []), {
    question: q,
    answer: "A、C",
  });
});

test("撤回、找不到或题目版本不一致时不返回任何题干或作答", () => {
  for (const result of [
    fromAttempt("a2", [saved], [q], []),
    fromAttempt("a1", [saved], [], [q.id]),
    fromAttempt("a1", [saved], [{ ...q, version: 2 + q.version }], []),
  ])
    assert.deepEqual(Object.keys(result), ["error"]);
});

test("预览白名单排除解析、来源、记录编号、成绩和私有配置", () => {
  const source = { ...q, options: ["甲", "乙"], privateKey: "private", attempts: [saved] };
  assert.deepEqual(previewPayload(source, "  A  "), {
    stem: q.stem,
    options: ["A. 甲", "B. 乙"],
    solution: "A",
  });
  assert.equal(previewPayload(source, " "), null);
  assert.equal(previewPayload({ stem: "", options: [] }, "A"), null);
});

test("阻止明显的密钥文本出现在题干、选项或作答预览", () => {
  for (const input of ["API_KEY=example", "Bearer example", "sk-demo0000"]) {
    assert.equal(looksSensitive(input), true);
    assert.equal(previewPayload({ stem: input, options: [] }, "A"), null);
    assert.equal(previewPayload({ stem: "题目", options: [input] }, "B"), null);
    assert.equal(previewPayload(q, input), null);
  }
});
