import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'iconfurnituree.com',
      },
      {
        protocol: 'https',
        hostname: '*.iconfurnituree.com',
      },
    ],
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          // Serve runtime-uploaded cPanel assets dynamically when not in static build output
          source: '/assets/uploads/:path*',
          destination: '/api/assets/:path*',
        },
      ],
    };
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
