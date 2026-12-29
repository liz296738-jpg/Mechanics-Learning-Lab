import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { catalog } from "../src/modules/content";
import { lessonDrawing, questionDrawing } from "../src/modules/content/diagrams";
import recall from "../src/modules/content/recall2027/drawings.json";
import manifest from "../src/modules/content/lessons/diagrams.json";
import { focusedQuestions, focusedDrawings } from "../src/modules/content/pilot";

test("概念图、例题图、巩固题图逐节覆盖，同节三图各自独立", () => {
  const used = new Set<string>();
  for (const { id, page, figure } of catalog.topics) {
    const concept = lessonDrawing(page, "concept");
    assert.ok(concept || figure || [23, 51, 52, 59, 63].includes(page!), id);
    const example = lessonDrawing(page, "example");
    const drill = questionDrawing({ id: "drill-" + id });
    assert.ok(example && drill, id);
    assert.notEqual(example.src, drill.src);
    if (concept) used.add(concept.src);
    used.add(example.src);
  }
  for (const q of catalog.questions) {
    const diagram = questionDrawing(q);
    assert.ok(diagram || q.figure, q.id);
    if (diagram) used.add(diagram.src);
  }
  assert.equal(
    used.size,
    Object.keys(manifest).length + Object.keys(recall).length + focusedQuestions.length,
  );
  assert.equal(questionDrawing({ id: "40-example" }), undefined);
  assert.equal(questionDrawing({ id: "__proto__" }), undefined);
  assert.match(lessonDrawing(40, "example")!.alt, /悬臂梁.*3 kN.*2 m/);
  assert.match(lessonDrawing(40, "drill")!.alt, /简支梁.*力偶/);
});

test("原创 SVG 与索引、TikZ 图名和替代文本一致，无嵌入图像、脚本或外部链接", () => {
  const names = Object.keys(manifest);
  const markers = readdirSync("figures")
    .filter((p) => p.endsWith(".tex"))
    .flatMap((p) =>
      [...readFileSync("figures/" + p, "utf8").matchAll(/^% @diagram ([\w-]+) *\| *(.+)$/gm)].map(
        (m) => [m[1], m[2].trim()] as const,
      ),
    );
  assert.deepEqual(markers.map(([k]) => k).sort(), names.sort());
  assert.deepEqual(
    readdirSync("public/mechanics").sort(),
    [...names, ...Object.keys(focusedDrawings)].map((k) => k + ".svg").sort(),
  );
  const descriptions = new Map(markers);
  for (const [key, { alt, width, height }] of Object.entries(manifest)) {
    assert.equal(alt, descriptions.get(key));
    assert.ok(alt.length > 5 && width > 20 && height > 20, key);
    const source = readFileSync("public/mechanics/" + key + ".svg", "utf8");
    assert.match(source, /<svg\b/);
    assert.match(source, /<path\b/);
    assert.doesNotMatch(source, /<(?:script|foreignObject|image)\b|\bon[a-z]+\s*=|\bhref="(?!#)/i);
  }
});
