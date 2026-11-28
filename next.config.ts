import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // 사진은 GitHub Pages(websszoa.github.io)의 webp 원본을 그대로 쓴다.
    // Vercel 이미지 최적화를 거치지 않아 사용량을 쓰지 않는다.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "websszoa.github.io",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "http",
        hostname: "**.kakaocdn.net",
      },
      {
        protocol: "https",
        hostname: "**.kakaocdn.net",
      },
    ],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
