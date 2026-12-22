import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCollectionDescription,
  PageCollection,
} from "@/components/page/page-collection";
import { PageFooter } from "@/components/page/page-footer";
import { getRegionCollection, getRegionCollections } from "@/lib/collections";
import { createPageMetadata } from "@/lib/metadata";

// 지역별 카페 모음 (예: /region/jeju → "제주 카페 추천")
// 카페가 2곳 이상인 시·도만 만든다. 없는 지역 주소는 proxy에서 404로 보낸다.
export function generateStaticParams() {
  return getRegionCollections().map(({ slug }) => ({ region: slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/region/[region]">): Promise<Metadata> {
  const { region } = await params;
  const collection = getRegionCollection(region);
  if (!collection) return {};
  return createPageMetadata({
    title: collection.title,
    description: getCollectionDescription(collection),
    path: collection.path,
  });
}

// params는 Suspense 밖에서 읽는다. (미리 만든 페이지의 본문이 숨김 영역 없이 HTML에 들어가게)
export default async function RegionPage({
  params,
}: PageProps<"/region/[region]">) {
  const { region } = await params;
  const collection = getRegionCollection(region);
  if (!collection) notFound();

  return (
    <>
      <PageCollection collection={collection} />
      <PageFooter />
    </>
  );
}
