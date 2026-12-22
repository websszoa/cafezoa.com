import {
  APP_DESCRIPTION,
  APP_ENG_NAME,
  APP_NAME,
  APP_SITE_URL,
} from "@/lib/constants";
import { getRegionCollections, getTypeCollections } from "@/lib/collections";

import cafes from "@/data/cafe-basic.json";
import cafeDetails from "@/data/cafe-details.json";

// /llms.txt: AI 검색·챗봇이 사이트 구조와 카페 목록을 빠르게 파악하도록 돕는 안내 파일 (llmstxt.org 형식)
// 카페 데이터(JSON)만 읽으므로 빌드할 때 한 번 만들어진다.
export function GET() {
  const listed = cafes.filter((cafe) => cafe.slug in cafeDetails);
  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${APP_SITE_URL}${path})${note ? `: ${note}` : ""}`;

  const body = [
    `# ${APP_NAME} (${APP_ENG_NAME})`,
    "",
    `> ${APP_DESCRIPTION}`,
    "",
    `${APP_NAME}는 한국의 카페 ${listed.length}곳을 직접 정리한 카페 탐방 가이드입니다. 카페마다 주소, 영업시간과 휴무일, 주차, 반려동물·아이 동반, 대표 메뉴 가격, 네이버·구글 평점(수집한 달 표기), 출처가 달린 방문자 후기 요약을 제공합니다. 평점은 외부 플랫폼의 값이며, 정보는 방문 전 매장에 다시 확인하는 것을 권장합니다.`,
    "",
    "## 지역별 카페",
    ...getRegionCollections().map((item) =>
      link(item.title, item.path, `${item.cafes.length}곳`),
    ),
    "",
    "## 테마별 카페",
    ...getTypeCollections().map((item) =>
      link(item.title, item.path, `${item.cafes.length}곳`),
    ),
    "",
    "## 카페 상세",
    ...listed.map((cafe) =>
      link(
        cafe.name,
        `/cafe/${cafe.slug}`,
        cafe.summary || cafe.location.address,
      ),
    ),
    "",
    "## 둘러보기",
    link("카페 지도", "/map", "전국 카페를 지도에서 보기"),
    link("카페 목록", "/list", "항목별 비교 표"),
    link("서비스 소개", "/about"),
    link("운영정책", "/policy", "정보 수집·후기 요약 기준"),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
