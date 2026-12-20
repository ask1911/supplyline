import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The pipeline's JSON files are read from disk at request time; make sure Vercel ships them.
  outputFileTracingIncludes: { "/**": ["./data/**/*"] },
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
