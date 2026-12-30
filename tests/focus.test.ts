import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { retired } from "../src/modules/content/retired";
import { catalog } from "../src/modules/content";
import {
  focusFor,
  focusRun,
  focusSets,
  focusedDrawings,
  focusedQuestions,
  foundations,
} from "../src/modules/content/pilot";
import { questionDrawing, solutionDrawing } from "../src/modules/content/diagrams";
import { filterQuestions, emptyLearning, isObjective, rate, submit } from "../src/modules/learning";
import { patternFor } from "../src/modules/content/patterns";

test("齿轮轴图中危险直径平行于横向合力，中性轴与之垂直", () => {
  const svg = readFileSync("public/mechanics/pilot-shaft-10-solution.svg", "utf8");
  const direction = (id: string) => {
    const line = svg.split("\n").find((row) => row.includes('id="' + id + '"'));
    assert.ok(line, id);
    const match = line.match(/d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)"/);
    assert.ok(match);
    const [x1, y1, x2, y2] = match.slice(1).map(Number);
    assert.ok(x1 !== x2 && y1 !== y2);
    return [x2 - x1, y2 - y1];
  };
  const [dx, dy] = direction("critical-diameter");
  const [nx, ny] = direction("neutral-axis");
  // SVG y grows downwards. The resultant points left and down in a ratio of 3:4.
  assert.ok(Math.abs(4 * dx + 3 * dy) < 1e-8);
  assert.ok(Math.abs(nx * dx + ny * dy) < 1e-8);
});

test("六个综合专题按难度排序，题面唯一，可按知识点查找，未混入必做题", () => {
  const ids = focusedQuestions.map((q) => q.id);
  assert.equal(new Set(ids).size, 30);
  assert.equal(new Set(catalog.questions.map((q) => q.stem.trim())).size, catalog.questions.length);
  const state = emptyLearning();
  for (const set of focusSets) {
    assert.equal(set.questions.length, 5);
    assert.equal(set.titles.length, 5);
    assert.equal(new Set(set.titles).size, 5);
    assert.equal(focusRun(set.questions.map((q) => q.id)), set);
    const levels = set.questions.map((q) => q.difficulty);
    assert.deepEqual(levels, ["medium", "medium", "hard", "hard", "hard"]);
    set.questions.forEach((q, i) => {
      const prior = "select-" + set.id + "-" + String(i + 1).padStart(2, "0");
      assert.equal(q.id, retired.has(prior) ? prior + "-v2" : prior);
      assert.ok(!retired.has(q.id));
      assert.equal(focusFor(q.id), set);
      assert.ok(
        (q.source === "讲义模型改编题" || q.source.startsWith("教材配套题 · ")) && !patternFor(q.id),
      );
      assert.ok(q.explanation.includes("易错点") && q.explanation.split("\n\n").length >= 3);
      for (const topicId of q.topicIds) {
        assert.ok(
          filterQuestions(catalog.questions, state, { topicIds: [topicId] }).some(
            (row) => row.id === q.id,
          ),
        );
      }
    });
  }
  assert.equal(focusRun([]), undefined);
  assert.equal(focusRun(ids), undefined);
  assert.equal(focusRun([ids[0], catalog.questions[0].id]), undefined);
  assert.equal(focusFor("pilot-beam-99"), undefined);
});

test("专题图件与题号、尺寸和白名单一致，题图与解答图分离", () => {
  const keys = new Set<string>();
  for (const q of [...foundations, ...focusedQuestions]) {
    const image = questionDrawing(q);
    assert.ok(image);
    assert.equal(image.src, "/mechanics/" + q.id + ".svg");
    keys.add(q.id);
    const answer = solutionDrawing(q.id);
    if (q.type === "drawing") assert.ok(answer);
    if (answer) {
      keys.add(q.id + "-solution");
      assert.equal(answer.src, "/mechanics/" + q.id + "-solution.svg");
    }
  }
  assert.deepEqual([...keys].sort(), Object.keys(focusedDrawings).sort());
  assert.equal(keys.size, 39);
  for (const [key, img] of Object.entries(focusedDrawings)) {
    const svg = readFileSync("public/mechanics/" + key + ".svg", "utf8");
    assert.ok(img.width > 0 && img.height > 0 && img.alt.trim().length >= 5, key);
    assert.match(svg, new RegExp("viewBox=[\"']0 0 " + img.width + " " + img.height + "[\"']"), key);
    assert.doesNotMatch(
      svg,
      /<(?:script|foreignObject|image|iframe|object|embed)\b|\bon[a-z]+\s*=|\bhref\s*=\s*["'](?!#)|@import|url\((?!#)/i,
      key,
    );
  }
});

test("全部新增题可按真实评分规则提交，主观题自评和客观判分分离", () => {
  let state = emptyLearning();
  let count = 0;
  for (const q of focusedQuestions) {
    const at = "2026-12-29T00:00:00.000Z";
    const objective = isObjective(q);
    state = submit(state, q, objective ? q.answer : [], q.id, at);
    assert.equal(state.attempts.at(-1)?.correct, objective ? true : null, q.id);
    if (!objective) state = rate(state, q.id, true);
    else count++;
  }
  assert.ok(count > 0 && count < 30);
  assert.equal(state.attempts.length, 30);
  assert.equal(state.attempts.filter((row) => row.selfRated === true).length, 30 - count);
  assert.deepEqual(state.mistakes, {});
});
