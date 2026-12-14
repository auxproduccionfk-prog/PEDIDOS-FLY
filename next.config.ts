import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Los headers de seguridad y la CSP con nonce se agregan en src/proxy.ts (fase 3).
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
