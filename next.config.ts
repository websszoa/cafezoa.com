import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // 이미지는 미리 webp로 최적화해 두므로 Next 이미지 최적화를 거치지 않고 원본을 그대로 쓴다.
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
  // 상세·지역·유형 페이지의 본문을 숨김 영역(hidden) 없이 HTML에 바로 넣기 위해 끈다.
  // 켜 두면 params를 <Suspense> 안에서 읽어야 해서, JS를 실행하지 않는 AI 크롤러가 본문을 숨김 콘텐츠로 본다.
  partialPrefetching: false,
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
