import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import data from "../analysis/items.json";
import { previewSchema } from "./schema";

const store = join(homedir(), ".mechanics-platform", "exams");
const index = new Map(Object.entries(data));
const digest = createHash("sha256")
  .update(JSON.stringify([...index].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))))
  .digest("hex");
const manifest = z.object({
  version: z.literal(1),
  index: z.literal(digest),
  batch: z.string().regex(/^[0-9a-f]{24}$/),
});

export function localRequest(headers: Headers) {
  const host = headers.get("host") ?? "";
  const origin = headers.get("origin");
  return (
    /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host) &&
    (!origin || origin === "http://" + host) &&
    headers.get("sec-fetch-site") === "same-origin" &&
    headers.get("x-exam-preview") === "1"
  );
}

export function lookup(paper: string, item: string) {
  if (!/^\d{4}[AB]?$/.test(paper) || !/^[1-9]\d{0,3}$/.test(item)) return;
  const row = index.get(paper)?.[Number(item) - 1];
  if (row) return { filename: paper + "-" + item + ".json", number: row[1] };
}

export async function getPreview(params: URLSearchParams) {
  const { batch } = manifest.parse(JSON.parse(await readFile(join(store, "manifest.json"), "utf8")));
  if (!params.size) return { ready: true };
  const paper = params.get("paper") ?? "";
  const match = lookup(paper, params.get("item") ?? "");
  if (!match) return null;
  const json = await readFile(join(store, batch, match.filename), "utf8");
  const result = previewSchema.parse(JSON.parse(json));
  return result.paper === paper && result.number === match.number ? result : null;
}
