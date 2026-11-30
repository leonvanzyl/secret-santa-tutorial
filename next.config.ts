import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Preview images read the vendored Poppins files at run time.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/**"],
    "/invite/[code]/opengraph-image": ["./assets/**"],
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
