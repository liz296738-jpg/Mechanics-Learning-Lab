// 本机先导入逐题详解，再运行 pnpm exec tsx tests/exam-render.ts。
// 只读本机预览，禁止将原题、答案、错误对象或渲染产物写入日志。
import { crc32, inflateSync } from "node:zlib";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rich } from "../src/components/markdown";
import { archive } from "../src/modules/analysis/archive";
import { getPreview } from "../src/modules/exams/local";

const failures: string[] = [];
const count = {
  papers: archive.length,
  questions: 0,
  figures: 0,
  diagrams: 0,
  options: 0,
  steps: 0,
  comparisons: 0,
  fields: 0,
  formulas: 0,
};
const expected = {
  papers: 16,
  questions: 292,
  figures: 194,
  diagrams: 44,
  options: 332,
  steps: 496,
  comparisons: 102,
};

// 校验签名、图像尺寸、每个数据块的完整性、压缩图像数据和文件结束标记。
function validPng(url: string) {
  const prefix = "data:image/png;base64,";
  if (!url.startsWith(prefix)) return false;
  const data = Buffer.from(url.slice(prefix.length), "base64");
  if (data.length < 45 || data.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return false;
  const parts: Buffer[] = [];
  for (let pos = 8; pos + 12 <= data.length;) {
    const len = data.readUInt32BE(pos);
    const end = pos + 8 + len;
    if (end + 4 > data.length) return false;
    const type = data.toString("ascii", pos + 4, pos + 8);
    if (crc32(data.subarray(pos + 4, end)) !== data.readUInt32BE(end)) return false;
    if (
      pos === 8 &&
      (type !== "IHDR" || len !== 13 || !data.readUInt32BE(16) || !data.readUInt32BE(20))
    ) {
      return false;
    }
    if (type === "IDAT") parts.push(data.subarray(pos + 8, end));
    if (type === "IEND") {
      return (
        len === 0 &&
        end + 4 === data.length &&
        parts.length > 0 &&
        inflateSync(Buffer.concat(parts), { maxOutputLength: 64 * 1024 * 1024 }).length > 0
      );
    }
    pos = end + 4;
  }
  return false;
}

function renderField(label: string, text: string) {
  // 依赖包报错可能附带输入片段。仅在同步渲染期间拦截诊断，保留出错的题序与字段。
  const { warn, error } = console;
  const diagnostic = () => {
    failures.push(label + " 渲染器警告");
  };
  try {
    console.warn = console.error = diagnostic;
    const html = renderToStaticMarkup(createElement(Rich, null, text));
    const formulas = (html.match(/class="katex"/g) ?? []).length;
    count.fields++;
    count.formulas += formulas;
    if (!text.trim() || !html.includes("<p>")) failures.push(label + " 无正文");
    if (/katex-error|\$/.test(html)) failures.push(label + " 公式出错或残留定界符");
    if (formulas * 2 !== (text.match(/\$/g) ?? []).length) failures.push(label + " 公式数不符");
  } catch {
    failures.push(label + " 渲染异常");
  } finally {
    console.warn = warn;
    console.error = error;
  }
}

async function verify() {
  await getPreview(new URLSearchParams());
  for (const volume of archive) {
    const paper = String(volume.year) + (volume.section ?? "");
    for (const { ordinal, number, kind, figurePage } of volume.items) {
      const label = [paper, ordinal].join("-");
      try {
        const result = await getPreview(new URLSearchParams({ paper, item: String(ordinal) }));
        if (!result || !("paper" in result) || result.paper !== paper || result.number !== number) {
          failures.push(label + " 题号与索引不符");
          continue;
        }
        count.questions++;
        if (Boolean(figurePage) !== Boolean(result.figure)) failures.push(label + " 题图与页码不符");
        if (result.diagramMissing) failures.push(label + " 解答图未导入");
        for (const field of ["figure", "diagram"] as const) {
          if (!result[field]) continue;
          try {
            if (!validPng(result[field])) failures.push(label + " " + field + " PNG 校验失败");
            else if (field === "figure") count.figures++;
            else count.diagrams++;
          } catch {
            failures.push(label + " " + field + " PNG 解码失败");
          }
        }
        const { stem, answer, steps, options, comparison } = result;
        if (
          kind === "选择"
            ? options.length !== 4 && !(options.length === 0 && result.figure)
            : options.length
        ) {
          failures.push(label + " 选项数量不符");
        }
        if (["选择", "判断"].includes(kind) !== Boolean(comparison))
          failures.push(label + " 辨析字段不符");
        if (steps.length !== (["计算", "作图", "证明"].includes(kind) ? 3 : 1)) {
          failures.push(label + " 解答步骤数不符");
        }
        count.options += options.length;
        count.steps += steps.length;
        renderField(label + " stem", stem.replaceAll("\n", "\n\n"));
        renderField(label + " answer", answer);
        steps.forEach((value, i) => renderField(label + " steps[" + i + "]", value));
        options.forEach((value, i) => renderField(label + " options[" + i + "]", value));
        if (comparison) {
          count.comparisons++;
          renderField(label + " comparison", comparison);
        }
      } catch {
        failures.push(label + " 本机题解读取或结构校验失败");
      }
    }
  }
  for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
    if (count[key] !== expected[key]) failures.push(key + " 总数不符");
  }
  console.log("本地题解校验", count);
  if (failures.length) {
    console.error("异常数", failures.length, failures.slice(0, 20));
    process.exitCode = 1;
  }
}

verify().catch(() => {
  console.error("无法完成本机校验，请确认已导入与当前索引匹配的完整题解。");
  process.exitCode = 1;
});
