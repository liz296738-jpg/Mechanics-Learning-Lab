import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import headers from "../security-headers.json" with { type: "json" };

// The default preview serves only the public export. Local originals are opt-in.
const files = new Map();
for (const entry of readdirSync("out", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  files.set("/" + relative("out", path).split(sep).join("/"), path);
}
if (!files.has("/index.html") || !files.has("/404.html")) {
  throw new Error("请先运行 pnpm build:static");
}

const originals =
  process.argv[3] === "--originals"
    ? await (await import("./local-originals.mjs")).addOriginals(files)
    : "";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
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
    if (originals && req.headers.host !== new URL(origin).host) return res.writeHead(403).end();
    const url = new URL(req.url, origin);
    const key = decodeURIComponent(url.pathname);
    if (!key.endsWith("/") && files.has(key + "/index.html")) {
      res.writeHead(308, { ...headers, Location: origin + url.pathname + "/" + url.search });
      return res.end();
    }
    const path = files.get(key.endsWith("/") ? key + "index.html" : key);
    const file = path ?? files.get("/404.html");
    let body = readFileSync(file);
    if (originals && extname(file) === ".html") {
      body = Buffer.from(body.toString("utf8").replace("</head>", () => originals + "</head>"));
    }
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
