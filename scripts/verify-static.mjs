// Read-only release gate. Run from the repository root after next build (output: "export").
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { require } from "tsx/cjs/api";

const { catalog } = require("../src/modules/content/demo/catalog.ts", import.meta.url);
const { focusedDrawings } = require("../src/modules/content/pilot/index.ts", import.meta.url);
const { archive } = require("../src/modules/analysis/archive.ts", import.meta.url);
const { paperKey, paperSource, readPaper } = require("../src/modules/exams/published.ts", import.meta
  .url);
const { recallPDF } = require("../src/modules/content/recall2027/index.ts", import.meta.url);
const readJSON = (name) => JSON.parse(readFileSync(name, "utf8"));
const diagrams = readJSON("src/modules/content/lessons/diagrams.json");
const recall = readJSON("src/modules/content/recall2027/drawings.json");

function filesUnder(dir) {
  const files = new Set();
  for (const item of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    const path = relative(dir, join(item.parentPath, item.name)).split(sep).join("/");
    assert(!item.isSymbolicLink(), "禁止发布符号链接 " + path);
    if (item.isFile()) files.add(path);
  }
  return files;
}

// Keep the public allowlist independent of whatever files happened to be copied into public/.
const resources = new Set([
  "examples/questions.json",
  "examples/topics.json",
  ...Object.keys(diagrams).map((id) => "mechanics/" + id + ".svg"),
  ...Object.keys(focusedDrawings).map((id) => "mechanics/" + id + ".svg"),
  ...Object.values(recall).map(({ src }) => src.slice(1)),
  ...[1, 3, 4].map((n) => "recall/2027/solution-" + n + ".svg"),
  recallPDF.slice(1),
]);
const files = filesUnder("out");
const paperPages = new Set();
let questions = 0;
for (const paper of archive) {
  const path = paperSource(paper).slice(1);
  const rows = readPaper(paper, readJSON("public/" + path));
  resources.add(path);
  questions += rows.length;
  for (const row of rows) {
    for (const src of [row.figure, row.diagram]) if (src) resources.add(src.slice(1));
  }
  const page = "papers/" + paperKey(paper);
  paperPages.add(page);
  const html = readFileSync("out/" + page + "/index.html", "utf8");
  for (const row of paper.items)
    assert(html.includes('id="q-' + row.ordinal + '"'), "原卷题目预渲染不完整 " + page);
}
assert.equal(paperPages.size, 16);
assert.equal(questions, 292);
assert.equal([...resources].filter((path) => path.startsWith("exam-papers/")).length, 254);
for (const path of filesUnder("public")) assert(resources.has(path), "未登记的公开文件 " + path);
for (const path of resources) {
  const original = readFileSync("public/" + path);
  assert(original.length && original.equals(readFileSync("out/" + path)), "资源缺损 " + path);
}

const topics = new Set(catalog.topics.map(({ id }) => "topics/" + id));
assert.equal(topics.size, 64, "课程目录的知识点数量发生变化，请核对发布范围");
const pages = new Set([
  "",
  "analysis",
  "course",
  "favorites",
  "formulas",
  "grading",
  "mistakes",
  "papers",
  "papers/2027",
  ...paperPages,
  "practice",
  "records",
  "review",
  ...topics,
]);
const documents = new Set(["404.html", "404/index.html", "icon.svg"]);
for (const page of [...pages, "_not-found"]) {
  const prefix = page ? page + "/" : "";
  // Next 16.5 emits separate tree and page segments used when navigating between routes.
  const segment = page.startsWith("topics/")
    ? "topics/$d$id"
    : paperPages.has(page)
      ? "papers/$d$id"
      : page;
  const nested = segment ? "__next." + segment + "/__PAGE__.txt" : "__next.__PAGE__.txt";
  const flat = nested.replaceAll("/", ".");
  for (const file of ["index.html", "index.txt", "__next._tree.txt", flat]) {
    documents.add(prefix + file);
  }
  // Windows exports can contain the nested file in addition to the URL fetched by the router.
  if (nested !== flat && files.has(prefix + nested)) {
    documents.add(prefix + nested);
    const canonical = readFileSync("out/" + prefix + flat);
    assert(canonical.equals(readFileSync("out/" + prefix + nested)), "导航文件冲突 " + prefix);
  }
}
for (const path of documents) assert(files.has(path), "缺少页面或客户端导航数据 " + path);
for (const { id, title } of catalog.topics) {
  const html = readFileSync("out/topics/" + id + "/index.html", "utf8");
  assert(html.includes(title), "知识点预渲染与课程目录不一致 " + id);
}

const references = new Set();
function checkReference(from, value) {
  if (value.startsWith("#") || value.startsWith("data:")) return;
  const url = new URL(value, "https://local.invalid/" + from);
  assert.equal(url.origin, "https://local.invalid", "发现外部资源 " + from);
  const path = decodeURIComponent(url.pathname.slice(1)).replace(/\/$/, "");
  assert(files.has(path) || pages.has(path), from + " 引用缺失的资源 " + path);
  references.add(path);
}

for (const path of files) {
  const generated =
    !path.includes("/.") && /^_next\/static\/[\w./~-]+\.(?:js|css|woff2?|ttf|svg)$/.test(path);
  assert(generated || resources.has(path) || documents.has(path), "未登记的导出文件 " + path);
  if (!/\.(?:html|txt|js|css|svg|json)$/.test(path)) continue;
  const text = readFileSync("out/" + path, "utf8");
  assert(text.trim(), "文件为空 " + path);
  // Report only the filename. Never write matched secret text to build logs.
  const privateData =
    /\/api\/exam-preview|["']\/admin\b|\.mechanics-platform|[a-z]:[\\/]+Users[\\/]|\/Users\/[^/]+\/|postgres(?:ql)?:\/\/|-----BEGIN [\w ]*PRIVATE KEY-----|sourceMappingURL=/i;
  assert(!privateData.test(text), "疑似包含私有路径、凭据或源映射 " + path);
  if (path.endsWith(".html")) {
    for (const [, url] of text.matchAll(/<(?:link|script|img|a)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)) {
      checkReference(path, url);
    }
  } else if (path.endsWith(".css")) {
    for (const [, url] of text.matchAll(/url\(["']?([^"')]+)["']?\)/gi)) checkReference(path, url);
  }
}

const fonts = [...references].filter((name) => name.includes("KaTeX_") && name.endsWith(".woff2"));
assert(fonts.length > 0, "缺少 KaTeX 字体引用");
for (const font of fonts)
  assert(readFileSync("out/" + font, "latin1").startsWith("wOF2"), "字体损坏 " + font);
assert(references.has("icon.svg"), "缺少网站图标引用");
for (const ext of [".css", ".js"]) {
  assert(
    [...references].some((name) => name.endsWith(ext)),
    "未引用必要资源 " + ext,
  );
}
console.log("静态发布检查通过", {
  pages: pages.size,
  topics: topics.size,
  originalPapers: paperPages.size,
  questions,
  publicAssets: resources.size,
  fonts: fonts.length,
  files: files.size,
});
