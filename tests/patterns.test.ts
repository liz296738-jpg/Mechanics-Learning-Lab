import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import katex from "katex";
import { catalog, questionSchema } from "../src/modules/content";
import { patterns, lessonPatterns, patternFor, practiceGroups } from "../src/modules/content/patterns";
import shapes from "../src/modules/content/patterns/blueprint.json";
import { archive } from "../src/modules/analysis/archive";
import { countItems, groupPapers } from "../src/modules/analysis/model";
import { questionDrawing, solutionDrawing } from "../src/modules/content/diagrams";
import { submit, rate, isObjective, emptyLearning } from "../src/modules/learning";
import { initialSnapshot, decodeSnapshot } from "../src/data/snapshot";

test("总库与 64 个单元共享一份题目，所有 457 个关联双向可达", () => {
  assert.equal(catalog.questions.length, 340);
  assert.equal(new Set(catalog.questions.map((q) => q.id)).size, 340);
  assert.equal(patterns.length, 304);
  assert.equal(new Set(patterns.map((r) => r.question.stem)).size, 304);
  assert.equal(new Set(patterns.map((r) => r.group)).size, 17);
  const topics = catalog.topics;
  const placements = topics.flatMap((t) => lessonPatterns(t.id));
  assert.equal(placements.length, 457);
  assert.equal(new Set(placements).size, 304);
  assert.deepEqual(
    topics.filter((t) => !lessonPatterns(t.id).length).map((t) => t.page),
    [23, 59, 63],
  );
  for (const r of patterns) {
    assert.equal(patternFor(r.id), r);
    assert.equal(
      catalog.questions.find((q) => q.id === r.id),
      r.question,
    );
    const x = shapes.find((t) => t.id === r.id)!;
    assert.deepEqual([r.kind, r.area, r.group], [x.k, x.t, x.group]);
    assert.deepEqual(
      topics.filter((t) => lessonPatterns(t.id).includes(r)).map((t) => t.page),
      x.l,
    );
    assert.ok(r.question.topicIds.length > 0);
    assert.deepEqual(
      topics.filter((t) => r.question.topicIds.includes(t.id)).map((t) => t.page),
      x.l,
    );
  }
});
test("保留每类题型和主考点的训练覆盖，考情汇总独立", () => {
  const hist = groupPapers(archive);
  assert.equal(countItems(hist.items), 292);
  assert.equal(hist.total, 2400);
  assert.equal(new Set(patterns.map((p) => p.area)).size, 26);
  for (const { topic, kind } of hist.items) {
    assert.ok(
      patterns.filter((p) => p.area === topic && p.kind === kind).length >=
        countItems(hist.items.filter((r) => r.topic === topic && r.kind === kind)),
      topic + kind,
    );
  }
  for (const [kind, num] of Object.entries({
    选择: 96,
    填空: 91,
    判断: 10,
    作图: 24,
    计算: 82,
    证明: 1,
  }))
    assert.equal(patterns.filter((t) => t.kind === kind).length, num);
});
test("新题均有文本解析，可渲染 LaTeX，作图题具备独立解答图，自动评分与自评可提交", () => {
  let state = emptyLearning();
  for (const { question: q } of patterns) {
    questionSchema.parse(q);
    assert.match(q.explanation, /易错点/);
    assert.doesNotMatch(JSON.stringify(q), /原卷|真题|回忆|\.png|\.pdf|!\[|<img|20(?:1\d|2[127])年/);
    for (const value of [q.stem, ...q.options, ...q.answer, q.explanation]) {
      assert.equal(value.split("$").length % 2, 1, q.id);
      for (const m of value.matchAll(/\$([^$]+)\$/g)) {
        try {
          katex.renderToString(m[1], { throwOnError: true, strict: "error" });
        } catch (e) {
          throw Error(q.id + " " + m[1] + " " + e);
        }
      }
    }
    if (q.type === "drawing" || q.id === "type-051" || q.id === "type-116") {
      assert.ok(questionDrawing(q));
      assert.ok(solutionDrawing(q.id));
    }
    for (const image of [questionDrawing(q), solutionDrawing(q.id)]) {
      if (!image) continue;
      const svg = readFileSync("public" + image.src, "utf8");
      assert.match(svg, /^<svg /);
      assert.doesNotMatch(
        svg,
        /<(?:script|foreignObject|image)\b|\bon[a-z]+\s*=|\bhref=|NaN|undefined|Infinity/i,
      );
    }
    const auto = isObjective(q);
    state = submit(state, q, auto ? q.answer : [], q.id, "2026-12-29T00:00:00.000Z");
    if (!auto) state = rate(state, q.id, true);
    assert.equal(state.attempts.at(-1)!.correct ?? state.attempts.at(-1)!.selfRated, true, q.id);
  }
  assert.equal(state.attempts.length, 304);
});
test("旧资源、逐卷路由、预览接口和导出脚本退出交付", () => {
  for (const file of [
    "public/exam-papers",
    "public/recall",
    "src/modules/content/recall2027",
    "src/app/papers/[id]",
    "src/app/papers/2027",
    "src/app/api/exam-preview",
    "scripts/export-papers.ts",
  ])
    assert.equal(existsSync(file), false, file);
  const old = initialSnapshot();
  old.learning.completed.push(catalog.topics[0].id);
  old.run = { id: "732dae22-98ea-432b-a851-0123456789ab", ids: ["recall-2027-fill-1"], submitted: [] };
  const next = decodeSnapshot(JSON.stringify(old));
  assert.equal(next.run, null);
  assert.deepEqual(old.learning, next.learning);
});

test("课程题数与能练习的题目一致，专题题只计一次，题型变式各计一道", () => {
  const { questions, topics } = catalog;
  const all = practiceGroups(questions);
  assert.equal(all.key.length, 304);
  assert.equal(all.extra.length, 36);
  for (const { id } of topics) {
    const { key, extra } = practiceGroups(questions, id);
    const ids = [...key.map((r) => r.id), ...extra];
    const linked = questions.filter((q) => q.topicIds.includes(id)).map((q) => q.id);
    assert.deepEqual(ids.sort(), linked.sort(), id);
    assert.equal(new Set(ids).size, ids.length);
  }
  for (const [id, k, e] of [
    ["conventions", 6, 1],
    ["pinned-column-buckling", 6, 4],
    ["biaxial-bending", 6, 1],
    ["fillet-weld", 0, 1],
  ] as const) {
    const { key, extra } = practiceGroups(questions, id);
    assert.deepEqual([key.length, extra.length], [k, e]);
  }
  const trial = { ...questions[0], id: "trial-course-example", topicIds: ["conventions"] };
  const local = practiceGroups([...questions, trial], "conventions");
  assert.equal(local.key.length, 6);
  assert.deepEqual(local.extra, ["select-base-02", trial.id]);
});

test("必做题内力图以细竖线填充，圈号与幅值分开，弯矩图不加圈号", () => {
  const counts: Record<string, number> = { N: 0, T: 0, V: 0, M: 0 };
  const fields = new Map([
    ["轴力图", ["N"]],
    ["扭矩图", ["T"]],
    ["剪弯图", ["V", "M"]],
  ]);
  for (const { area, question: q } of patterns) {
    const expected = fields.get(area);
    if (!expected) continue;
    const src = solutionDrawing(q.id)!.src;
    const svg = readFileSync("public" + src, "utf8");
    const plots = svg.split('<g data-plot="').slice(1);
    assert.deepEqual(
      plots.map((p) => p[0]),
      expected,
      q.id,
    );
    for (const plot of plots) {
      const field = plot[0];
      counts[field]++;
      const unit = { N: "kN", T: "N·m", V: "kN", M: "kN·m" }[field];
      assert.match(plot, /<path class="axis"[^>]*marker-end="url\(#axis-tip\)"/, q.id);
      assert.match(plot, /<path class="vertical-axis"[^>]*marker-end="url\(#axis-tip\)"/, q.id);
      assert.match(plot, /<text class="axis-position"[^>]*>x<\/text>/, q.id);
      const quantity = plot.match(/<text class="axis-quantity"[^>]*>(.*?)<\/text>/)?.[1];
      assert.equal(quantity?.replace(/<[^>]+>/g, ""), field + " (" + unit + ")", q.id);
      const hatches = plot.match(/<path class="ordinates"[^>]* d="([^"]+)"/)?.[1];
      assert.ok(hatches && (hatches.match(/M[\d.]+ [\d.]+V[\d.]+/g)?.length ?? 0) >= 30, q.id);
      const signs = [...plot.matchAll(/data-sign="([+-])"/g)].map((m) => m[1]);
      const values = [...plot.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map((m) => m[1]);
      const numbers = values.filter((v) => /^[+\-−]?\d+(\.\d+)?$/.test(v));
      assert.equal(numbers.length, field === "M" ? 1 : 2, q.id);
      assert.ok(
        numbers.every((n) => /^\d/.test(n)),
        q.id,
      );
      assert.equal((plot.match(/<circle /g) ?? []).length, signs.length, q.id);
      if (field === "M") assert.deepEqual(signs, [], q.id);
      else if (field === "V") assert.deepEqual(signs, ["+", "-"], q.id);
      else {
        const parts = [...q.answer[0].matchAll(/([+-])(\d+)\s+(?:kN|N·m)/g)];
        assert.equal(parts.length, 2, q.id);
        assert.deepEqual(
          signs,
          parts.map((m) => m[1]),
          q.id,
        );
        assert.deepEqual(
          numbers,
          parts.map((m) => m[2]),
          q.id,
        );
      }
    }
  }
  assert.deepEqual(counts, { N: 8, T: 9, V: 7, M: 7 });
});
