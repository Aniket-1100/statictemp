import type { NextConfig } from "next";

/**
 * Static export for Firebase Hosting.
 * - output: "export"  → `next build` writes plain HTML/JS/CSS to /out
 * - images.unoptimized → no image server; responsive WebP/AVIF sizes are
 *   generated at build time by scripts/images.mjs and served via <Picture>.
 * - trailingSlash → /shop/ → /shop/index.html, which Firebase serves cleanly.
 * cacheComponents / partialPrefetching are not supported with static export.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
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
