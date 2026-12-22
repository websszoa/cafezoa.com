import Link from "next/link";
import { MapPinned, Sparkles } from "lucide-react";
import { CafeCard } from "@/components/page/page-card-prop";
import { PageHeader } from "@/components/page/page-header";
import { PageJsonLd } from "@/components/page/page-json-ld";
import { APP_NAME, APP_SITE_URL } from "@/lib/constants";
import {
  getRegionCollections,
  getTypeCollections,
  isParkingAvailable,
  isPetAllowed,
  type Cafe,
  type CafeCollection,
} from "@/lib/collections";
import { getCafeCoverUrl } from "@/lib/images";
import { getLatestRating } from "@/lib/ratings";
import { formatRating } from "@/lib/rating-format";
import { cn } from "@/lib/utils";

import cafeDetails from "@/data/cafe-details.json";

type Detail = {
  parking?: string[];
  pet?: string[];
  price?: Record<string, number | null>;
};
const details = cafeDetails as Record<string, Detail | undefined>;

function canPark(cafe: Cafe) {
  return isParkingAvailable(details[cafe.slug]?.parking);
}

function allowsPets(cafe: Cafe) {
  return isPetAllowed(details[cafe.slug]?.pet);
}

function getAmericanoPrice(cafe: Cafe) {
  const price = details[cafe.slug]?.price?.["아메리카노"];
  return typeof price === "number" ? price : null;
}

// 모음 페이지 소개 문단. 숫자는 모두 데이터에서 계산한다. (AI 검색이 그대로 인용하기 좋은 사실 위주 문장)
export function getCollectionSummary(collection: CafeCollection) {
  const { cafes, kind, name } = collection;
  const label = kind === "region" ? `${name} 카페` : name;
  const parking = cafes.filter(canPark).length;
  const pets = cafes.filter(allowsPets).length;
  const prices = cafes
    .map(getAmericanoPrice)
    .filter((price): price is number => price !== null);
  const rated = cafes.find((cafe) => {
    const rating = getLatestRating(cafe.slug, "naver")?.rating;
    return rating !== undefined && rating > 0;
  });
  const topRating = rated ? getLatestRating(rated.slug, "naver") : null;

  const sentences = [
    `카페조아에 소개된 ${label}는 모두 ${cafes.length}곳입니다.`,
    `이 가운데 ${parking}곳은 주차가 가능하고, ${pets > 0 ? `${pets}곳은 반려동물과 함께 갈 수 있습니다.` : "반려동물 동반이 가능한 곳은 없습니다."}`,
  ];
  if (prices.length > 0) {
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    sentences.push(
      min === max
        ? `아메리카노 가격은 ${min.toLocaleString()}원입니다.`
        : `아메리카노 가격은 ${min.toLocaleString()}원부터 ${max.toLocaleString()}원까지입니다.`,
    );
  }
  if (rated && topRating) {
    sentences.push(
      `네이버 평점이 가장 높은 곳은 ${rated.name}(${formatRating(topRating.rating)}점, ${topRating.month} 기준)입니다.`,
    );
  }
  return sentences.join(" ");
}

export function getCollectionDescription(collection: CafeCollection) {
  const label =
    collection.kind === "region" ? `${collection.name} 카페` : collection.name;
  return `${label} ${collection.cafes.length}곳을 네이버 평점 순으로 모았어요. 주차, 반려동물, 아메리카노 가격까지 한눈에 비교해 보세요.`;
}

function getCollectionJsonLd(collection: CafeCollection) {
  const url = `${APP_SITE_URL}${collection.path}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      name: collection.title,
      description: getCollectionDescription(collection),
      url,
      inLanguage: "ko-KR",
      isPartOf: { "@type": "WebSite", name: APP_NAME, url: APP_SITE_URL },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: collection.cafes.length,
        itemListElement: collection.cafes.map((cafe, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: cafe.name,
          url: `${APP_SITE_URL}/cafe/${cafe.slug}`,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: APP_NAME,
          item: APP_SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: collection.kind === "region" ? "지역별 카페" : "테마별 카페",
          item: `${APP_SITE_URL}/list`,
        },
        { "@type": "ListItem", position: 3, name: collection.title, item: url },
      ],
    },
  ];
}

export function PageCollection({ collection }: { collection: CafeCollection }) {
  const others =
    collection.kind === "region"
      ? getRegionCollections()
      : getTypeCollections();

  return (
    <>
      <PageJsonLd data={getCollectionJsonLd(collection)} />
      <PageHeader
        icon={
          collection.kind === "region" ? (
            <MapPinned className="size-7 sm:size-9" />
          ) : (
            <Sparkles className="size-7 sm:size-9" />
          )
        }
        title={collection.title}
        description={getCollectionDescription(collection)}
        tone="dark"
      />
      <div className="bg-autumn border-t border-b border-[#ead9ca]/15">
        <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <section
            aria-labelledby="collection-summary"
            className="rounded-3xl bg-white p-6 text-bark sm:p-8"
          >
            <h2
              id="collection-summary"
              className="font-paperlogy text-2xl font-semibold sm:text-3xl"
            >
              {collection.title}, 한눈에 보기
            </h2>
            <p className="mt-4 text-sm leading-7 break-keep text-[#5f4639] sm:text-base">
              {getCollectionSummary(collection)}
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-xl text-left text-sm">
                <caption className="sr-only">
                  {collection.title} 비교표: 위치, 네이버 평점, 주차, 반려동물,
                  아메리카노 가격
                </caption>
                <thead className="border-b-2 border-bark text-xs text-[#795f55]">
                  <tr>
                    <th scope="col" className="py-2 pr-3">
                      카페
                    </th>
                    <th scope="col" className="py-2 pr-3">
                      위치
                    </th>
                    <th scope="col" className="py-2 pr-3">
                      네이버 평점
                    </th>
                    <th scope="col" className="py-2 pr-3">
                      주차
                    </th>
                    <th scope="col" className="py-2 pr-3">
                      반려동물
                    </th>
                    <th scope="col" className="py-2">
                      아메리카노
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {collection.cafes.map((cafe) => {
                    const rating = getLatestRating(cafe.slug, "naver");
                    const price = getAmericanoPrice(cafe);
                    return (
                      <tr
                        key={cafe.slug}
                        className="border-b border-[#ead9ca] last:border-b-0"
                      >
                        <th scope="row" className="py-2.5 pr-3 font-bold">
                          <Link
                            href={`/cafe/${cafe.slug}`}
                            className="hover:text-autumn hover:underline underline-offset-3"
                          >
                            {cafe.name}
                          </Link>
                        </th>
                        <td className="py-2.5 pr-3 text-[#5f4639]">
                          {cafe.location.address
                            .split(" ")
                            .slice(0, 2)
                            .join(" ")}
                        </td>
                        <td className="py-2.5 pr-3">
                          {rating ? formatRating(rating.rating) : "정보 없음"}
                        </td>
                        <td className="py-2.5 pr-3">
                          {canPark(cafe) ? "가능" : "불가·정보 없음"}
                        </td>
                        <td className="py-2.5 pr-3">
                          {allowsPets(cafe) ? "가능" : "불가"}
                        </td>
                        <td className="py-2.5">
                          {price === null
                            ? "정보 없음"
                            : `${price.toLocaleString()}원`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">
            {collection.cafes.map((cafe, index) => (
              <CafeCard
                key={cafe.slug}
                slug={cafe.slug}
                name={cafe.name}
                types={cafe.type}
                address={cafe.location.address}
                latitude={cafe.location.latitude}
                longitude={cafe.location.longitude}
                description={cafe.description}
                image={getCafeCoverUrl(cafe.slug)}
                naverRating={
                  getLatestRating(cafe.slug, "naver")?.rating ?? null
                }
                href={`/cafe/${cafe.slug}`}
                eager={index < 3}
              />
            ))}
          </ul>

          <CollectionLinks
            title={
              collection.kind === "region"
                ? "다른 지역 카페도 둘러보세요"
                : "다른 테마 카페도 둘러보세요"
            }
            items={others}
            currentSlug={collection.slug}
            className="mt-14"
          />
        </main>
      </div>
    </>
  );
}

// 지역·테마 모음 링크 묶음. 홈과 모음 페이지에서 함께 쓴다.
export function CollectionLinks({
  title,
  items,
  currentSlug,
  className,
  tone = "dark",
}: {
  title: string;
  items: CafeCollection[];
  currentSlug?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <nav aria-label={title} className={className}>
      <h2
        className={cn(
          "font-paperlogy text-2xl font-semibold",
          tone === "dark" ? "text-white" : "text-bark",
        )}
      >
        {title}
      </h2>
      <ul className="mt-5 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.slug}>
            <Link
              href={item.path}
              aria-current={item.slug === currentSlug ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors",
                item.slug === currentSlug
                  ? "border-leaf bg-leaf text-bark"
                  : tone === "dark"
                    ? "border-white/40 text-white hover:bg-white hover:text-bark"
                    : "border-bark text-bark hover:bg-bark hover:text-white",
              )}
            >
              {item.kind === "region" ? `${item.name} 카페` : item.name}
              <span className="text-xs opacity-70">{item.cafes.length}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
