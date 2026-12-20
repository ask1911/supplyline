import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The pipeline's JSON files are read from disk at request time; make sure Vercel ships them.
  outputFileTracingIncludes: { "/**": ["./data/**/*"] },
  // The service worker must never be cached, so notification fixes reach phones right away.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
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
