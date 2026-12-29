import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import headers from "../security-headers.json";
import { reviewHref } from "../src/modules/practice/review-link";

test("解析页使用固定路径，只传一个经过编码的记录编号", () => {
  for (const id of ["9bcb6462-03d0-4910-bcae-12fe7ced5c11", "a/b?c&d#e", ""]) {
    const link = new URL(reviewHref(id), "https://local.invalid/");
    assert.equal(link.pathname, "/review");
    assert.deepEqual([...link.searchParams], [["id", id]]);
    assert.equal(link.hash, "");
  }
});

test("静态 Blueprint 仅发布 out，沿用 Node 响应头，不启用首页兜底或启动命令", () => {
  const yaml = readFileSync("render.yaml", "utf8");
  assert.match(yaml, /^\s+runtime: static$/m);
  assert.match(yaml, /^\s+buildCommand: pnpm install --frozen-lockfile && pnpm build:static$/m);
  assert.match(yaml, /^\s+staticPublishPath: \.\/out$/m);
  assert.doesNotMatch(yaml, /^\s+(?:startCommand|routes):/m);
  for (const [name, value] of Object.entries(headers)) {
    const rule = "      - path: /*\n        name: " + name + "\n        value: ";
    const text = yaml.replaceAll("\r\n", "\n").split(rule)[1]?.split("\n")[0];
    assert.ok(text === value || text === JSON.stringify(value), name);
  }
});
