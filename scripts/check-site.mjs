import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import securityHeaders from "../security-headers.json" with { type: "json" };

// One visit per invocation. Keep the intervals before the next cold visit free of traffic.
const base = new URL(process.argv[2] || "http://127.0.0.1:4173");
assert(base.pathname === "/" && !base.search && !base.hash && !base.username && !base.password);
assert(
  base.protocol === "https:" ||
    (base.protocol === "http:" && ["localhost", "127.0.0.1"].includes(base.hostname)),
);
console.log(new Date().toISOString(), base.origin);
const routes = [
  ["/", "力学研习室"],
  ["/topics/normal-force/", "光滑面的约束反力"],
  ["/papers/2027/", "回忆重构卷"],
  ["/analysis/", "考情分析"],
  ["/review/?id=missing", "答案解析"],
  ["/course/__next.course.__PAGE__.txt", null],
  ["/recall/2027/819_2027.pdf", null],
];
for (const [path, title] of routes) {
  const start = performance.now();
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30000) });
  const body = Buffer.from(await response.arrayBuffer());
  console.log(
    path,
    response.status,
    Math.round(performance.now() - start) + "ms",
    body.length + " bytes",
  );
  assert.equal(response.status, 200);
  assert.equal(new URL(response.url).origin, base.origin);
  if (title) {
    assert.match(response.headers.get("content-type") ?? "", /text\/html/i);
    assert(body.toString().includes(title), "响应缺少预期页面内容 " + path);
    for (const [name, value] of Object.entries(securityHeaders)) {
      assert(response.headers.get(name)?.includes(value), "检查响应头 " + name + " " + path);
    }
  } else if (path.endsWith(".pdf")) {
    assert.equal(body.subarray(0, 5).toString(), "%PDF-");
  } else {
    assert(body.length > 0 && !body.toString().toLowerCase().includes("<!doctype html"));
  }
}
console.log("静态站点抽查通过。请另外用浏览器检查交互与移动端。");
