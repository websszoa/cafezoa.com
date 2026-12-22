import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { APP_IMAGE_BASE_URL, APP_NAME, APP_SLOGAN } from "@/lib/constants";
import { introLinks } from "@/lib/menu";
import { AdminStats } from "@/components/admin/admin-stats";
import { CollectionLinks } from "@/components/page/page-collection";
import { getRegionCollections, getTypeCollections } from "@/lib/collections";

import cafeDetails from "@/data/cafe-details.json";

import { GoogleLoginButton } from "@/components/auth/auth-button-google";
import { KakaoLoginButton } from "@/components/auth/auth-button-kakao";
import { NaverLoginButton } from "@/components/auth/auth-button-naver";

export function PageIntro() {
  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-autumn text-white">
      <div
        className="autumn-background-pattern pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <span className="leaf-fall leaf-fall-slow absolute -top-8 left-[4%] aspect-180/165 w-24 overflow-hidden opacity-90 sm:w-36">
          <Image
            src={`${APP_IMAGE_BASE_URL}images/leaf-maple-yellow.png`}
            fill
            sizes="(min-width: 640px) 144px, 96px"
            alt=""
            className="object-contain"
          />
        </span>
        <span className="leaf-fall leaf-fall-medium absolute top-[12%] right-[5%] aspect-180/165 w-20 overflow-hidden opacity-80 sm:w-32">
          <Image
            src={`${APP_IMAGE_BASE_URL}images/leaf-maple-red.png`}
            fill
            sizes="(min-width: 640px) 128px, 80px"
            alt=""
            className="object-contain"
          />
        </span>
        <span className="leaf-fall leaf-fall-fast absolute top-[34%] left-[8%] aspect-180/165 w-14 overflow-hidden opacity-55 sm:w-24">
          <Image
            src={`${APP_IMAGE_BASE_URL}images/leaf-oak-orange.png`}
            fill
            sizes="(min-width: 640px) 96px, 56px"
            alt=""
            className="object-contain"
          />
        </span>
      </div>

      {/* 관리자로 로그인했을 때만 보이는 현황 숫자 */}
      <AdminStats className="absolute top-4 left-4 z-30" />

      <section className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col items-center px-5 pt-18 sm:pt-22 text-center">
        <p className="font-paperlogy flex items-center gap-2.5 text-xs font-black tracking-[0.2em] uppercase">
          Cafe curation guide
        </p>
        <h1 className="font-pappin mt-6 text-[clamp(3.5rem,16vw,8.25rem)] leading-[0.84] font-bold -tracking-widest uppercase [text-shadow:5px_5px_0_var(--color-autumn-dark)] sm:mt-8">
          <span className="sr-only">{`${APP_NAME} | ${APP_SLOGAN} `}</span>
          <span aria-hidden="true">
            <span className="text-leaf">cafe</span>
            <span>zoa</span>
          </span>
        </h1>
        <p className="font-nanum mt-5 leading-5.5 sm:leading-6.5 font-medium break-keep text-sm sm:text-base sm:mt-7">
          좋은 카페, 소중한 사람들과
          <span className="block">전국의 멋진 카페를 한눈에 찾아보세요!</span>
        </p>

        <div
          className="relative z-20 mt-7 grid w-full max-w-xs grid-cols-1 gap-3 sm:mt-9 sm:gap-4"
          aria-label="카페 보기 방식"
        >
          {introLinks.map(({ href, description, icon: Icon }) => (
            <Button
              key={href}
              render={<Link href={href} />}
              nativeButton={false}
              variant="autumn"
              size="lg"
            >
              <Icon className="size-5" />
              {description}
            </Button>
          ))}
        </div>

        <div
          className="relative z-20 mt-7 flex items-center justify-center gap-4 sm:mt-8"
          aria-label="소셜 로그인"
        >
          <GoogleLoginButton />
          <KakaoLoginButton />
          <NaverLoginButton />
        </div>

        {/* 일러스트는 내용 아래에 이어 붙인다. (화면이 짧은 모바일에서 버튼·로그인 위로 겹치지 않도록)
            내용이 짧으면 mt-auto로 화면 맨 아래에 붙고, 길면 그만큼 아래로 밀려 스크롤된다. (640px 이상은 예전처럼 화면 아래에 겹쳐 깐다) */}
        <div className="mt-auto -mb-4 w-[min(760px,100vw)] shrink-0 pt-6 sm:absolute sm:-bottom-8 sm:left-1/2 sm:mb-0 sm:-translate-x-1/2 sm:pt-0">
          <div className="relative aspect-1680/936">
            <Image
              src={`${APP_IMAGE_BASE_URL}images/main-hero-autumn.webp`}
              fill
              alt="가을 야외 카페에서 커피를 즐기는 사람들"
              priority
              sizes="(max-width: 768px) 100vw, 760px"
              className="object-contain drop-shadow-[0_24px_18px_rgba(132,42,13,0.2)]"
            />
          </div>
        </div>
      </section>

      {/* 첫 화면 아래 소개 글과 지역·테마별 모음 링크.
          검색엔진·AI 검색이 사이트가 무엇을 다루는지 이해하고, 모음 페이지로 따라 들어가게 한다. */}
      <section
        aria-labelledby="intro-about"
        className="relative z-10 mx-auto w-full max-w-4xl px-5 pt-20 pb-24 sm:pt-28"
      >
        <h2
          id="intro-about"
          className="font-paperlogy text-3xl font-semibold sm:text-4xl"
        >
          카페조아는 이런 곳이에요
        </h2>
        <p className="mt-5 text-sm leading-7 break-keep text-white/90 sm:text-base sm:leading-8">
          {`카페조아는 전국의 대형 카페, 오션뷰 카페, 식물원 카페 등 ${Object.keys(cafeDetails).length}곳을 직접 정리한 카페 탐방 가이드입니다. 카페마다 영업시간과 휴무일, 주차, 반려동물·아이 동반, 대표 메뉴 가격, 네이버·구글 평점과 방문자 후기 요약을 한 페이지에서 확인할 수 있어요. 지도에서 내 주변 카페를 찾거나, 아래에서 지역과 테마별로 골라 보세요.`}
        </p>
        <CollectionLinks
          title="지역별 카페"
          items={getRegionCollections()}
          className="mt-12"
        />
        <CollectionLinks
          title="테마별 카페"
          items={getTypeCollections()}
          className="mt-10"
        />
      </section>
    </main>
  );
}
