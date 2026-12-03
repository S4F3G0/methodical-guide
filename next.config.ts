import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  output: process.env.VERCEL ? undefined : "standalone",
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  experimental: {
    serverActions: {
      allowedOrigins: [
        "127.0.0.1:45341",
        "127.0.0.1:39669",
        "localhost:3001",
        "192.168.0.120:3001",
      ],
    },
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
