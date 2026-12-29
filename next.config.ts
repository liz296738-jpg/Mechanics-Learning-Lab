import type { NextConfig } from "next";
import securityHeaders from "./security-headers.json";

const exporting = process.env.MLL_STATIC_EXPORT === "1";

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
};

if (exporting) {
  // Public App Router entries use .tsx. The .ts route handler and server-only
  // pages must never enter the export graph, even on a developer's machine.
  config.output = "export";
  config.pageExtensions = ["tsx"];
  config.trailingSlash = true;
  config.images = { unoptimized: true };
} else {
  config.headers = async () => {
    return [
      {
        source: "/:path*",
        headers: Object.entries(securityHeaders).map(([key, value]) => ({ key, value })),
      },
    ];
  };
}
export default config;
