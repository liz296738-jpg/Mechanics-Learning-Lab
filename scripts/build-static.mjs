import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { normalizeSegments } from "./static-segments.mjs";

// Keep the mode scoped to this child process on Windows and Linux alike.
const require = createRequire(import.meta.url);
const build = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
  env: { ...process.env, MLL_STATIC_EXPORT: "1" },
  stdio: "inherit",
});
if (build.error) throw build.error;
process.exitCode = build.status ?? 1;
if (build.status === 0) normalizeSegments();
