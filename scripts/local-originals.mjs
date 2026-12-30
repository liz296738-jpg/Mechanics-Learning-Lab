import { createRequire } from "node:module";
import { readFileSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sets from "../src/modules/content/pilot/selected.json" with { type: "json" };

// The public export never reads this directory. The local preview exposes only
// named, verified images, never a general file server for the source folders.
const folder = fileURLToPath(new URL("../../力学研习室-原图版/materials/", import.meta.url));
const selected = new Map(
  sets
    .flatMap((g) => g.items)
    .filter((i) => i.question.id.endsWith("-v2"))
    .map((i) => [i.question.id, i]),
);

function readIndex(name) {
  return JSON.parse(readFileSync(join(folder, name + ".json"), "utf8"));
}

export async function addOriginals(files) {
  const sharp = createRequire(import.meta.resolve("next/package.json"))("sharp");
  const index = Object.create(null);
  const notes = readIndex("text");
  for (const name of ["book", "lecture1", "lecture2"]) {
    for (const [id, entry] of Object.entries(readIndex(name))) {
      const item = selected.get(id);
      if (!item || index[id] || item.question.source.startsWith("教材配套题") !== (name === "book")) {
        throw new Error("题号重复或来源不符 " + id);
      }
      const row = { figures: [], solutions: [], source: name === "book" ? "教材" : "讲义" };
      for (const field of ["stem", "supplement", "transcript"]) {
        const content = notes[id]?.[field];
        if (typeof content === "string" && content.trim()) row[field] = content;
      }
      for (const [key, kind] of [
        ["figures", "q"],
        ["solutions", "a"],
      ]) {
        const list = entry[key];
        if (!Array.isArray(list) || (!list.length && !(kind === "q" && id === "select-column-03-v2"))) {
          throw new Error("缺少配图或解答 " + id + " " + key);
        }
        for (const [n, filename] of list.entries()) {
          const base = id + "-" + kind + (n + 1);
          if (![base + ".png", base + ".jpg", base + ".jpeg"].includes(filename)) {
            throw new Error("文件名或顺序不匹配 " + filename);
          }
          const file = join(folder, filename);
          if (!lstatSync(file).isFile()) throw new Error("需要普通图片文件 " + filename);
          const { width, height, format } = await sharp(file).metadata();
          if (!width || !height || format !== (filename.endsWith(".png") ? "png" : "jpeg")) {
            throw new Error("图片格式不符 " + filename);
          }
          const src = "/originals/" + filename;
          files.set(src, file);
          const what = kind === "q" ? "题图" : "解答";
          row[key].push({
            src,
            width,
            height,
            alt: item.title + " · " + what + (list.length > 1 ? " " + (n + 1) : ""),
          });
        }
      }
      index[id] = row;
    }
  }
  if (Object.keys(index).length !== selected.size || Object.keys(notes).some((id) => !index[id])) {
    throw new Error("本地资料与专项题目不匹配，请检查原图清单");
  }
  console.log("已载入本地原图", selected.size, "题");
  const data = JSON.stringify(index).replaceAll("<", "\\u003c");
  return '<script type="application/json" id="mll-originals">' + data + "</script>";
}
