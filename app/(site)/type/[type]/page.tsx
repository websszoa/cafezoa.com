import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCollectionDescription,
  PageCollection,
} from "@/components/page/page-collection";
import { PageFooter } from "@/components/page/page-footer";
import { getTypeCollection, getTypeCollections } from "@/lib/collections";
import { createPageMetadata } from "@/lib/metadata";

// 유형(테마)별 카페 모음 (예: /type/ocean-view → "오션뷰 카페 추천")
// 카페가 3곳 이상인 유형만 만든다. 없는 유형 주소는 proxy에서 404로 보낸다.
export function generateStaticParams() {
  return getTypeCollections().map(({ slug }) => ({ type: slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/type/[type]">): Promise<Metadata> {
  const { type } = await params;
  const collection = getTypeCollection(type);
  if (!collection) return {};
  return createPageMetadata({
    title: collection.title,
    description: getCollectionDescription(collection),
    path: collection.path,
  });
}

// params는 Suspense 밖에서 읽는다. (미리 만든 페이지의 본문이 숨김 영역 없이 HTML에 들어가게)
export default async function TypePage({ params }: PageProps<"/type/[type]">) {
  const { type } = await params;
  const collection = getTypeCollection(type);
  if (!collection) notFound();

  return (
    <>
      <PageCollection collection={collection} />
      <PageFooter />
    </>
  );
}
