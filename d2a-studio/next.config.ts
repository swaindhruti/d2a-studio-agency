import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export doesn't support cacheComponents or partialPrefetching yet.
  output: "export",
  experimental: {
    agentFeedback: true,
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
