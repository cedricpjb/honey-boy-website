import type { NextConfig } from "next";
import { isLive } from "./lib/site-mode";

const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  // App Router emits inline bootstrap scripts. Only local development needs eval.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "frame-src https://www.google.com/maps",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Keep next dev from appending managed blocks to the project's AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Keep server code in sync with static pages even when the build variable is unset.
  env: { NEXT_PUBLIC_SITE_MODE: isLive ? "live" : "concept" },
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(isLive
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
