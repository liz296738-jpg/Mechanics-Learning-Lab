import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";
import katex from "katex";
import { archive } from "../src/modules/analysis/archive";
import type { ExamPaper } from "../src/modules/analysis/model";
import { paperKey, paperSource, readPaper } from "../src/modules/exams/published";

const root = "public/exam-papers";
const keys =
  "2011A 2011B 2012A 2012B 2013A 2013B 2014A 2014B 2015A 2016B 2017 2018 2019 2020 2021 2022".split(" ");

function questions(paper: ExamPaper) {
  return readPaper(paper, JSON.parse(readFileSync("public" + paperSource(paper), "utf8")));
}

test("16 份授权试卷的 292 道题按卷面顺序逐题匹配索引、题图页和详解", () => {
  assert.deepEqual(archive.map(paperKey).sort(), keys);
  let count = 0;
  for (const paper of archive) {
    assert.equal(paperSource(paper), "/exam-papers/" + paperKey(paper) + ".json");
    const rows = questions(paper);
    assert.equal(rows.length, paper.total);
    for (const [i, row] of rows.entries()) {
      const item = paper.items[i];
      assert.equal(item.ordinal, i + 1);
      assert.equal(row.paper, paperKey(paper));
      assert.equal(row.number, item.number);
      assert.equal(Boolean(row.figure), Boolean(item.figurePage));
      assert.equal(row.diagramMissing, false);
      assert.equal(row.steps.length, ["计算", "作图", "证明"].includes(item.kind) ? 3 : 1);
      assert.equal(Boolean(row.comparison), ["选择", "判断"].includes(item.kind));
      if (item.kind === "选择") {
        assert.ok(row.options.length === 4 || (!row.options.length && row.figure));
      } else assert.equal(row.options.length, 0);
      count++;
    }
  }
  assert.equal(count, 292);
});

test("拒绝缺题、换序、错卷、未知字段、跨题和非本站图件地址", () => {
  const paper = archive.find((p) => paperKey(p) === "2022")!;
  const [first, second, ...rest] = questions(paper);
  assert.throws(() => readPaper(paper, rest));
  assert.throws(() => readPaper(paper, [second, first, ...rest]));
  for (const patch of [
    { paper: "2011A" },
    { number: second.number },
    { privateNote: "unexpected" },
    { diagramMissing: true },
    { figure: first.figure ? "" : "/exam-papers/2022/1-figure.png" },
    { figure: "/exam-papers/2022/2-figure.png" },
    { figure: "/exam-papers/2022/1-diagram.png" },
    { figure: "https://example.invalid/1-figure.png" },
    { diagram: "/exam-papers/2021/1-diagram.png" },
    { diagram: "/exam-papers/2022/../1-diagram.png" },
    { diagram: "data:image/png;base64,AAAA" },
  ]) {
    assert.throws(() => readPaper(paper, [{ ...first, ...patch }, second, ...rest]));
  }
});

test("公开目录仅含授权清单，194 张题图和 44 张解答图还原后与原批次摘要一致", () => {
  const approved = "5abaf467bbb7c1c15980264b97fa63e64b663527addfac0e141800bd3c00739c";
  const digest = createHash("sha256");
  const counts = { figure: 0, diagram: 0 };
  const files = new Set(keys.map((key) => key + ".json"));
  for (const key of keys) {
    const paper = archive.find((p) => paperKey(p) === key)!;
    for (const [i, item] of questions(paper).entries()) {
      const original = { ...item };
      for (const type of ["figure", "diagram"] as const) {
        if (!item[type]) continue;
        const path = key + "/" + (i + 1) + "-" + type + ".png";
        assert.equal(item[type], "/exam-papers/" + path);
        const png = readFileSync(join(root, path));
        assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
        assert.ok(png.readUInt32BE(16) && png.readUInt32BE(20));
        original[type] = "data:image/png;base64," + png.toString("base64");
        files.add(path);
        counts[type]++;
      }
      digest.update(JSON.stringify(original)).update("\n");
    }
  }
  assert.deepEqual(counts, { figure: 194, diagram: 44 });
  assert.equal(digest.digest("hex"), approved);
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const path = relative(root, join(entry.parentPath, entry.name)).split(sep).join("/");
    if (entry.isDirectory()) assert.ok(keys.includes(path), path);
    else assert.ok(entry.isFile() && files.delete(path), path);
  }
  assert.equal(files.size, 0);
});

test("原题、选项、解题步骤和辨析中的 2496 处公式均可用 KaTeX 渲染", () => {
  let count = 0;
  for (const paper of archive) {
    for (const q of questions(paper)) {
      for (const text of [q.stem, ...q.options, q.answer, ...q.steps, q.comparison]) {
        const parts = text.split("$");
        assert.equal(parts.length % 2, 1);
        for (let i = 1; i < parts.length; i += 2) {
          assert.ok(parts[i].trim());
          try {
            katex.renderToString(parts[i], {
              trust: false,
              maxExpand: 300,
              maxSize: 12,
              strict: "ignore",
              throwOnError: true,
            });
          } catch {
            assert.fail(q.paper + "/" + q.number + " 公式渲染失败");
          }
          count++;
        }
      }
    }
  }
  assert.equal(count, 2496);
});
