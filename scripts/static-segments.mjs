import { copyFileSync, constants, existsSync, readFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";

// Next 16.5.3 on Windows can leave backslashes from path.relative in segment
// names. The browser always fetches dotted names, including on nested routes.
export function normalizeSegments(root = "out") {
  let added = 0;
  for (const path of readdirSync(root, { recursive: true })) {
    if (!path.endsWith(".txt")) continue;
    const parts = path.split(sep);
    const start = parts.findIndex((part) => part.startsWith("__next."));
    if (start < 0 || start === parts.length - 1) continue;
    const page = join(root, ...parts.slice(0, start));
    if (!existsSync(join(page, "__next._tree.txt"))) continue;
    const source = join(root, path);
    const alias = join(page, parts.slice(start).join("."));
    if (existsSync(alias)) {
      if (!readFileSync(source).equals(readFileSync(alias))) throw new Error("导航文件冲突 " + alias);
    } else {
      copyFileSync(source, alias, constants.COPYFILE_EXCL);
      added++;
    }
  }
  console.log("已补齐静态导航文件", added);
}
