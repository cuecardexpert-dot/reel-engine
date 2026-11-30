import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Old per-account links (before 2026-11-20) open the same page at its plain URL.
  async redirects() {
    return [
      {source: "/ideas", destination: "/", permanent: false},
      {source: "/indian-business", destination: "/", permanent: false},
      {source: "/indian-business/:path*", destination: "/:path*", permanent: false},
      {source: "/consumer-tech", destination: "/", permanent: false},
      {source: "/consumer-tech/:path*", destination: "/", permanent: false},
    ];
  },
  turbopack: {
    // Watch only web/: reel builds write lots of files in the parent folder, which made open pages reload over and over.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
