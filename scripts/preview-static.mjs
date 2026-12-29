import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import headers from "../security-headers.json" with { type: "json" };

// Serve only regular files already present under out/. No framework or SPA fallback.
const files = new Map();
for (const entry of readdirSync("out", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  files.set("/" + relative("out", path).split(sep).join("/"), path);
}
if (!files.has("/index.html") || !files.has("/404.html")) {
  throw new Error("请先运行 pnpm build:static");
}

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
};
const port = Number(process.argv[2] ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("端口无效");
const origin = "http://127.0.0.1:" + port;
createServer((req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  try {
    const url = new URL(req.url, origin);
    const key = decodeURIComponent(url.pathname);
    if (!key.endsWith("/") && files.has(key + "/index.html")) {
      res.writeHead(308, { ...headers, Location: origin + url.pathname + "/" + url.search });
      return res.end();
    }
    const path = files.get(key.endsWith("/") ? key + "index.html" : key);
    const file = path ?? files.get("/404.html");
    const body = readFileSync(file);
    res.writeHead(path ? 200 : 404, {
      ...headers,
      "Content-Type": mime[extname(file)] ?? "application/octet-stream",
      "Content-Length": body.length,
      "Cache-Control": "no-store",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, "127.0.0.1", () => console.log("静态文件预览", origin));
