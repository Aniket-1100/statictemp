import type { NextConfig } from "next";

/**
 * Static export for Netlify and Firebase Hosting.
 * - output: "export"  → `next build` writes plain HTML/JS/CSS to /out
 * - images.unoptimized → no image server; responsive WebP/AVIF sizes are
 *   generated at build time by scripts/images.mjs and served via <Picture>.
 * - trailingSlash → /shop/ → /shop/index.html, served as a directory index.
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
