import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(
  fileURLToPath(import.meta.url)
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable Cache Components
  cacheComponents: false,

  // Disable Partial Prefetching
  partialPrefetching: false,

  // Turbopack configuration
  turbopack: {
    root: projectRoot,

    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;