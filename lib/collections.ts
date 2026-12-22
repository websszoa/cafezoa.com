import { getLatestRating } from "@/lib/ratings";

import cafes from "@/data/cafe-basic.json";
import cafeDetails from "@/data/cafe-details.json";

// 지역별(/region/{slug})·유형별(/type/{slug}) 카페 모음 페이지.
// "제주 카페", "오션뷰 카페"처럼 사람들이 실제로 검색하는 말에 맞는 페이지를 데이터에서 만든다.
// 카페가 너무 적은 모음은 내용이 빈약한 페이지가 되므로 만들지 않는다. (MIN_* 참고)

export type Cafe = (typeof cafes)[number];

// 상세 페이지가 있는 카페만 모음에 넣는다. (모음 페이지의 카드는 모두 상세 페이지로 연결)
const listedCafes = cafes.filter((cafe) => cafe.slug in cafeDetails);

// 이 수보다 카페가 적은 지역·유형은 페이지를 만들지 않는다.
const MIN_REGION_CAFES = 2;
const MIN_TYPE_CAFES = 3;

// 시·도. 주소 첫 단어가 "경기"나 "경기도"처럼 줄임말·정식 명칭으로 섞여 있어서 둘 다 받는다.
const REGIONS = [
  { slug: "seoul", name: "서울", match: ["서울", "서울특별시"] },
  { slug: "busan", name: "부산", match: ["부산", "부산광역시"] },
  { slug: "daegu", name: "대구", match: ["대구", "대구광역시"] },
  { slug: "incheon", name: "인천", match: ["인천", "인천광역시"] },
  { slug: "gwangju", name: "광주", match: ["광주", "광주광역시"] },
  { slug: "daejeon", name: "대전", match: ["대전", "대전광역시"] },
  { slug: "ulsan", name: "울산", match: ["울산", "울산광역시"] },
  { slug: "sejong", name: "세종", match: ["세종", "세종특별자치시"] },
  { slug: "gyeonggi", name: "경기", match: ["경기", "경기도"] },
  {
    slug: "gangwon",
    name: "강원",
    match: ["강원", "강원도", "강원특별자치도"],
  },
  { slug: "chungbuk", name: "충북", match: ["충북", "충청북도"] },
  { slug: "chungnam", name: "충남", match: ["충남", "충청남도"] },
  {
    slug: "jeonbuk",
    name: "전북",
    match: ["전북", "전라북도", "전북특별자치도"],
  },
  { slug: "jeonnam", name: "전남", match: ["전남", "전라남도"] },
  { slug: "gyeongbuk", name: "경북", match: ["경북", "경상북도"] },
  { slug: "gyeongnam", name: "경남", match: ["경남", "경상남도"] },
  { slug: "jeju", name: "제주", match: ["제주", "제주특별자치도"] },
] as const;

// 유형. 주소창에 한글이 그대로 보이지 않게 영문 slug를 쓴다.
const TYPES = [
  { slug: "large", type: "대형카페", name: "대형 카페" },
  { slug: "architecture", type: "건축미카페", name: "건축미 카페" },
  { slug: "ocean-view", type: "오션뷰카페", name: "오션뷰 카페" },
  { slug: "botanical", type: "식물원카페", name: "식물원 카페" },
  { slug: "garden", type: "정원카페", name: "정원 카페" },
  { slug: "unique", type: "이색카페", name: "이색 카페" },
  { slug: "view", type: "전망카페", name: "전망 좋은 카페" },
  { slug: "bakery", type: "베이커리카페", name: "베이커리 카페" },
  { slug: "rooftop", type: "루프탑카페", name: "루프탑 카페" },
  { slug: "forest-view", type: "숲뷰카페", name: "숲뷰 카페" },
  { slug: "roastery", type: "로스터리카페", name: "로스터리 카페" },
  { slug: "nature", type: "자연경관카페", name: "자연경관 카페" },
  { slug: "hanok", type: "한옥카페", name: "한옥 카페" },
  { slug: "lake-view", type: "호수뷰카페", name: "호수뷰 카페" },
] as const;

export type CafeCollection = {
  kind: "region" | "type";
  slug: string;
  // 화면 제목에 쓰는 이름 (예: "제주", "오션뷰 카페")
  name: string;
  // 페이지 제목 (예: "제주 카페 추천", "오션뷰 카페 추천")
  title: string;
  path: string;
  cafes: Cafe[];
};

// 주소 → 시·도 slug. 목록에 없는 시·도면 undefined.
export function getRegionSlug(address: string) {
  const province = address.split(" ")[0];
  return REGIONS.find((region) =>
    (region.match as readonly string[]).includes(province),
  )?.slug;
}

// 유형 이름 → 유형 slug. 모음 페이지가 없는 유형이면 undefined.
export function getTypeSlug(type: string) {
  const key = type.replace(/\s+/g, "");
  return getTypeCollections().find((item) => item.typeKey === key)?.slug;
}

// 네이버 평점이 높은 순(신규점·평점 없음은 뒤로), 같으면 이름 순.
function sortByRating(items: Cafe[]) {
  const rating = (cafe: Cafe) =>
    getLatestRating(cafe.slug, "naver")?.rating ?? 0;
  return [...items].sort(
    (a, b) => rating(b) - rating(a) || a.name.localeCompare(b.name, "ko"),
  );
}

export function getRegionCollections(): CafeCollection[] {
  return REGIONS.map((region) => ({
    kind: "region" as const,
    slug: region.slug,
    name: region.name,
    title: `${region.name} 카페 추천`,
    path: `/region/${region.slug}`,
    cafes: sortByRating(
      listedCafes.filter(
        (cafe) => getRegionSlug(cafe.location.address) === region.slug,
      ),
    ),
  })).filter((item) => item.cafes.length >= MIN_REGION_CAFES);
}

export function getTypeCollections(): (CafeCollection & { typeKey: string })[] {
  return TYPES.map((item) => ({
    kind: "type" as const,
    slug: item.slug,
    typeKey: item.type,
    name: item.name,
    title: `${item.name} 추천`,
    path: `/type/${item.slug}`,
    cafes: sortByRating(
      listedCafes.filter((cafe) =>
        cafe.type.some((type) => type.replace(/\s+/g, "") === item.type),
      ),
    ),
  })).filter((item) => item.cafes.length >= MIN_TYPE_CAFES);
}

export function getRegionCollection(slug: string) {
  return getRegionCollections().find((item) => item.slug === slug) ?? null;
}

export function getTypeCollection(slug: string) {
  return getTypeCollections().find((item) => item.slug === slug) ?? null;
}

// 카페가 속한 시·도 모음. (상세 페이지 브레드크럼·링크용) 모음 페이지가 없으면 null.
export function getCafeRegionCollection(address: string) {
  const slug = getRegionSlug(address);
  return slug ? getRegionCollection(slug) : null;
}

// 주차: 정보가 있고 "불가"가 없으면 가능으로 본다. (예: ["약 100대 정도", "무료"])
export function isParkingAvailable(parking: string[] = []) {
  return parking.length > 0 && !parking.some((item) => item.includes("불가"));
}

// 반려동물: 첫 항목이 "가능"을 담고 "불가"가 아니면 가능으로 본다. (조건부·야외 테라스 동반 포함)
export function isPetAllowed(pet: string[] = []) {
  const first = pet[0] ?? "";
  return first.includes("가능") && !first.includes("불가");
}
