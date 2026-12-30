import assert from "node:assert/strict";
import test from "node:test";
import { availableQuestions, initialSnapshot } from "../src/data/snapshot";
import bank from "../src/modules/content/patterns/bank.json";
import { isObjective, rate, stats } from "../src/modules/learning";
import { recordAnswer } from "../src/modules/study/actions";

const at = "2026-12-30T12:00:00.000Z";
const questions = availableQuestions([]).filter((q) => q.id.startsWith("type-"));
function attempt(id: string, answer: string[]) {
  return recordAnswer(initialSnapshot(), id, answer, "audit", at).learning;
}

test("001–304 题号、作答类型、选项和答案与练习入口逐题对应", () => {
  assert.equal(questions.length, 304);
  const byId = new Map(questions.map((q) => [q.id, q]));
  assert.equal(bank.length, 304);
  for (const [i, row] of bank.entries()) {
    assert.equal(row.id, "type-" + String(i + 1).padStart(3, "0"));
    const q = byId.get(row.id);
    assert.ok(q, row.id);
    assert.equal(q.type, row.type, row.id);
    assert.equal(q.stem, row.stem, row.id);
    assert.equal(q.explanation, row.explanation, row.id);
    assert.deepEqual(q.options, row.options, row.id);
    assert.deepEqual(q.answer, row.answer, row.id);
    assert.equal(isObjective(q), row.kind === "选择" || row.kind === "判断", row.id);
  }
});

test("96 道单选与 10 道判断遍历全部 404 个选项，核对解析、判分与错题收录", () => {
  let trials = 0;
  let hits = 0;
  for (const q of questions.filter(isObjective)) {
    const result = q.explanation.split("**结果**")[1].split("**易错点**")[0];
    const letter = result.match(/选 ([A-D])。/)?.[1];
    assert.ok(letter, q.id);
    assert.deepEqual(q.answer, [letter], q.id);
    if (q.type === "boolean") {
      assert.deepEqual(q.options, ["正确", "错误"], q.id);
    } else {
      assert.equal(q.options.length, 4, q.id);
      const units = new Set(q.options.map((opt) => opt.split("$").at(-1)));
      assert.equal(units.size, 1, q.id);
      const chosen = q.options[letter.charCodeAt(0) - 65];
      assert.ok(result.replace("\\approx ", "").includes(chosen), q.id);
    }
    for (const i of q.options.keys()) {
      const key = String.fromCharCode(65 + i);
      const expected: boolean = key === letter;
      const state = attempt(q.id, [key]);
      const [entry] = state.attempts;
      assert.equal(entry.questionId, q.id);
      assert.equal(entry.correct, expected, q.id + key);
      assert.equal(entry.selfRated, null);
      assert.equal(stats(state).accuracy, expected ? 100 : 0);
      assert.equal(state.mistakes[q.id]?.count ?? 0, expected ? 0 : 1);
      assert.equal(rate(state, entry.id, !expected), state);
      trials++;
      if (entry.correct) hits++;
    }
    for (const invalid of [[], ["A", "B"], ["A", "A"], ["E"], [q.options[0]]]) {
      assert.throws(() => attempt(q.id, invalid), /请选择有效的选项/, q.id);
    }
  }
  assert.equal(trials, 404);
  assert.equal(hits, 106);
});

test("198 道自评题保留纸面和文本作答，不凭数值、舍入差或单位替学生判分", () => {
  // 这里只检查平台评分行为。量纲和数值精度另由 tests/recompute304.py 独立验证。
  const probes = new Map([
    ["type-013", ["15.732 mrad", "0.015732 rad", "15.731 mrad", "15.732 rad"]],
    ["type-052", ["适用欧拉公式，92.896 MPa", "0.092896 GPa", "92.895 MPa", "92.896 kN"]],
    ["type-244", ["+48 N·m，方向为逆时针。", "48000 N·mm", "−48 N·m", "48 N"]],
  ]);
  const subjective = questions.filter((q) => !isObjective(q));
  assert.equal(subjective.length, 198);
  for (const q of subjective) {
    const variants = [[], q.answer, ...(probes.get(q.id) ?? []).map((s) => [s])];
    for (const answer of variants) {
      const state = attempt(q.id, answer);
      const [entry] = state.attempts;
      assert.deepEqual(entry.answer, answer, q.id);
      assert.equal(entry.correct, null, q.id);
      assert.equal(entry.selfRated, null, q.id);
      assert.equal(stats(state).pending, 0);
      for (const mark of [true, false]) {
        const rated = rate(state, entry.id, mark);
        assert.equal(rated.attempts[0].selfRated, mark, q.id);
        assert.equal(stats(rated).accuracy, null);
        assert.equal(stats(rated).pending, mark ? 0 : 1);
      }
    }
  }
});
