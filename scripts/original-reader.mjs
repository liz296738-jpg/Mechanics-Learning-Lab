// Local reading copy. Never run as part of public export.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import katex from "katex";
import sets from "../src/modules/content/pilot/selected.json" with { type: "json" };
import { addOriginals } from "./local-originals.mjs";
const folder = fileURLToPath(new URL("../../力学研习室-原图版/", import.meta.url));
const files = new Map();
const index = await addOriginals(files);
const rows = JSON.parse(index.slice(index.indexOf(">") + 1, index.lastIndexOf("<")));
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
function format(s) {
  return s
    .split(/(\$\$[\s\S]*?\$\$|\$[^$]*?\$)/g)
    .map((t) => {
      if (!t.startsWith("$")) return esc(t).replaceAll("**", "").replaceAll("\n\n", "<br>");
      const n = t.startsWith("$$") ? 2 : 1;
      return katex.renderToString(t.slice(n, -n), {
        displayMode: n === 2,
        output: "mathml",
        strict: "ignore",
        trust: false,
        throwOnError: true,
      });
    })
    .join("");
}
function picture({ src, width, height, alt }) {
  const base64 = readFileSync(files.get(src)).toString("base64");
  return (
    '<button class="scan" type="button" aria-label="放大' +
    esc(alt) +
    '"><img alt="' +
    esc(alt) +
    '" loading="lazy" width="' +
    width +
    '" height="' +
    height +
    '" src="data:image/' +
    (src.endsWith(".png") ? "png" : "jpeg") +
    ";base64," +
    base64 +
    '"></button>'
  );
}
const nav = [],
  pages = [];
let initial = 0;
for (const set of sets) {
  const items = set.items.filter(({ question: q }) => rows[q.id]);
  if (!items.length) continue;
  nav.push('<optgroup label="' + esc(set.label) + '">');
  for (const { title, question: q } of items) {
    const row = rows[q.id],
      n = pages.length;
    const source = row.source === "教材" ? "教材 " + q.source.split("》").at(-1) : "讲义";
    const start = q.id === "select-shaft-02-v2";
    if (start) initial = n;
    nav.push(
      '<option value="' +
        n +
        '" ' +
        (start ? "selected" : "") +
        ">" +
        String(n + 1).padStart(2, "0") +
        "　" +
        esc(title) +
        "</option>",
    );
    pages.push(
      "<article " +
        (start ? "" : "hidden") +
        '><div class="meta">' +
        esc(set.label) +
        "　 /　" +
        esc(source) +
        "</div><h1>" +
        esc(title) +
        "</h1>" +
        '<div class="stem">' +
        format(row.stem ?? q.stem) +
        '</div><div class="figures">' +
        row.figures.map(picture).join("") +
        "</div>" +
        q.options
          .map((t, i) => "<p>" + String.fromCharCode(65 + i) + "　" + format(t) + "</p>")
          .join("") +
        "<details><summary>查看" +
        row.source +
        "原解</summary>" +
        (q.options.length ? "<p>正确选项　" + esc(q.answer.join("、")) + "</p>" : "") +
        row.solutions.map(picture).join("") +
        (row.transcript
          ? '<details><summary>查看文字排版</summary><div class="text">' +
            format(row.transcript) +
            "</div></details>"
          : "") +
        (row.supplement
          ? '<div class="text"><b>补充计算</b><br>' + format(row.supplement) + "</div>"
          : "") +
        "</details></article>",
    );
  }
  nav.push("</optgroup>");
}
const html =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>力学研习室 · 原图练习</title>' +
  "<style>" +
  readFileSync(new URL("./original-reader.css", import.meta.url), "utf8") +
  "</style>" +
  "<body><main><header><strong>力学研习室</strong>　原图练习 <span>共 " +
  pages.length +
  " 题</span></header>" +
  '<nav><select aria-label="选择练习题">' +
  nav.join("") +
  '</select><button id="prev">上一题</button><button id="next">下一题</button></nav>' +
  pages.join("") +
  "<footer>点击图片放大查看。此离线文件不保存练习记录。</footer></main>" +
  '<dialog aria-label="大图"><button id="back">关闭大图</button><div><img alt=""></div></dialog>' +
  "<script>const initial=" +
  initial +
  ";" +
  readFileSync(new URL("./original-reader.js", import.meta.url), "utf8") +
  "</script></body></html>";
writeFileSync(join(folder, "打开原图版.html"), html);
console.log("已生成离线练习", pages.length, "题 /", files.size, "张原图");
