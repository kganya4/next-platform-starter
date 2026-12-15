import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// One .env at the repo root serves every app and package (CLAUDE.md).
// forceReload: Next has already loaded apps/web (which has no .env) and caches that result.
loadEnvConfig(
  fileURLToPath(new URL("../..", import.meta.url)),
  process.env.NODE_ENV !== "production",
  undefined,
  true,
);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Workspace packages ship TypeScript source.
  transpilePackages: ["@twinlease/ui", "@twinlease/schema", "@twinlease/db"],
  serverExternalPackages: ["postgres", "bcryptjs"],
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The console and auth pages must never be framed. (The prospect embed, M4, will be.)
      { source: "/(console|login|signup)(.*)", headers: [{ key: "X-Frame-Options", value: "DENY" }] },
    ];
  },
};

export default config;
