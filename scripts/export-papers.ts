// pnpm exec tsx scripts/export-papers.ts
// 手动生成已授权的 2011–2022 年版。公开项目的构建、运行均不读取本机题库。
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { archive } from "../src/modules/analysis/archive";
import { getPreview } from "../src/modules/exams/local";
import type { Preview } from "../src/modules/exams/schema";

// 按卷号、原有卷内题序对完整 Preview 求摘要，避免新增卷或新导入批次自动进入公开资源。
const approved = "5abaf467bbb7c1c15980264b97fa63e64b663527addfac0e141800bd3c00739c";
const keys = [
  "2011A",
  "2011B",
  "2012A",
  "2012B",
  "2013A",
  "2013B",
  "2014A",
  "2014B",
  "2015A",
  "2016B",
  "2017",
  "2018",
  "2019",
  "2020",
  "2021",
  "2022",
];
const root = join("public", "exam-papers");

async function exportPapers() {
  const digest = createHash("sha256");
  const files = new Map<string, Buffer>();
  const counts = { questions: 0, figure: 0, diagram: 0 };
  const index = new Map(archive.map((p) => [String(p.year) + (p.section ?? ""), p]));
  for (const paper of keys) {
    const volume = index.get(paper);
    assert(volume);
    const rows: Preview[] = [];
    for (const { ordinal, number, figurePage } of volume.items) {
      const data = await getPreview(new URLSearchParams({ paper, item: String(ordinal) }));
      assert(data && "paper" in data && data.paper === paper && data.number === number);
      assert(!data.diagramMissing && Boolean(data.figure) === Boolean(figurePage));
      assert.equal(ordinal, rows.length + 1);
      digest.update(JSON.stringify(data)).update("\n");
      const row = { ...data };
      for (const type of ["figure", "diagram"] as const) {
        if (!data[type]) continue;
        const bytes = Buffer.from(data[type].slice("data:image/png;base64,".length), "base64");
        assert(bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a");
        assert("data:image/png;base64," + bytes.toString("base64") === data[type]);
        const path = paper + "/" + ordinal + "-" + type + ".png";
        files.set(path, bytes);
        row[type] = "/exam-papers/" + path;
        counts[type]++;
      }
      rows.push(row);
      counts.questions++;
    }
    const json = JSON.stringify(rows);
    assert(!/data:image|\.mechanics-platform|[a-z]:[\\/]+Users[\\/]|file:\/\//i.test(json));
    files.set(paper + ".json", Buffer.from(json + "\n"));
  }
  assert.deepEqual(counts, { questions: 292, figure: 194, diagram: 44 });
  assert.equal(digest.digest("hex"), approved);

  // 先校验整个批次，再写缺少的文件。已有内容若有改动则保留并报错。
  for (const path of ["public", root, ...keys.map((key) => join(root, key))]) {
    if (!existsSync(path)) mkdirSync(path);
    assert(lstatSync(path).isDirectory());
  }
  for (const [name, bytes] of files) {
    const path = join(root, name);
    if (existsSync(path)) assert(lstatSync(path).isFile() && readFileSync(path).equals(bytes));
  }
  for (const [name, bytes] of files) {
    const path = join(root, name);
    if (!existsSync(path)) writeFileSync(path, bytes, { flag: "wx" });
    assert(readFileSync(path).equals(bytes));
  }
  console.log("授权卷导出核对通过", { papers: keys.length, ...counts, files: files.size });
}

exportPapers().catch(() => {
  // 校验错误可能携带本机题面或目录，避免将错误对象输出到日志。
  console.error("导出中止。请核对本机题库、授权批次、题目索引和目标目录中的已有文件。");
  process.exitCode = 1;
});
