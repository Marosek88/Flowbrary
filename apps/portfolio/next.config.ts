import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML/CSS/JS in out/, hosted like any static site (S3 + CloudFront planned). See ADR 0002.
  output: "export",
  // cacheComponents / partialPrefetching are off: Next 16.5 does not support them with output: "export".
  // A fully static site does not need them; revisit if the portfolio ever moves to a server. See ADR 0002.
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
