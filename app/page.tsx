// app/page.tsx
import Header from "../components/live/Header";
import CategoryBar from "../components/live/CategoryBar";
import MainBanner from "../components/live/MainBanner";
import StripBanner from "../components/live/StripBanner";
import SectionRow from "../components/live/SectionRow";
import CurationBanner from "../components/live/CurationBanner";
import Footer from "../components/live/Footer";

import CurationMagazineBanner from "../components/live/CurationMagazineBanner";
import CurationIndexGrid from "../components/live/CurationIndexGrid";

import { getLiveBanners } from "../lib/liveData";
import { getFeaturedLiveEventsByCategory } from "../lib/liveEventsData";

// ✅ 새로 만든 lib
import {
  getActiveMagazine,
  getActiveIndexCards,
  getActiveStrip,
} from "../lib/liveCurationsData";

export default async function HomePage() {
  const banners = await getLiveBanners();

  const [
    inbound,
    concerts,
    musicals,
    etcEvents,
    inboundMagazine,
    concertIndexCards,
    musicalStrip,
  ] = await Promise.all([
    // ✅ 메인(Home): isActive + isFeatured + featuredRank 정렬 결과만
    getFeaturedLiveEventsByCategory("inbound", 8),
    getFeaturedLiveEventsByCategory("concert", 8),
    getFeaturedLiveEventsByCategory("musical", 8),
    getFeaturedLiveEventsByCategory("etc", 8),

    // ✅ DB 큐레이션
    getActiveMagazine("inbound"),
    getActiveIndexCards("concert", 6),
    getActiveStrip("musical"),
  ]);

  // ✅ 매거진 배너 데이터(없으면 null)
  const magazineImages =
    inboundMagazine?.thumbs?.slice(0, 3).map((t) => ({
      src: t.thumbUrl,
      alt: t.alt ?? inboundMagazine.title,
    })) ?? [];

  // ✅ 인덱스 6개(문서 1개 = 카드 1개)
  const indexItems = concertIndexCards.map((d) => ({
    id: d.id,
    title: d.title,
    meta: d.meta ?? "",
    imageUrl: d.imageUrl,
    href: d.href ?? "#",
    category: d.category,
    eventId: d.eventId,
  }));

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Header />
      <CategoryBar />

      <main className="mx-auto max-w-6xl px-4 pb-20">
        <MainBanner banners={banners} />
        <StripBanner />

        {/* 1) 내한 */}
        <SectionRow
          title="내한"
          subtitle="해외 아티스트 내한 일정"
          events={inbound}
        />

        {/* ✅ DB 매거진이 있으면 노출 */}
        {inboundMagazine ? (
          <CurationMagazineBanner
            title={inboundMagazine.title}
            description={inboundMagazine.description}
            images={magazineImages}
            href={inboundMagazine.href ?? "#"} // 상세는 나중
          />
        ) : null}

        {/* 2) 콘서트 */}
        <SectionRow
          title="콘서트"
          subtitle="놓치면 아쉬운 라이브 라인업"
          events={concerts}
        />

        {/* ✅ DB 인덱스가 있으면 노출 */}
        {indexItems.length > 0 ? (
          <CurationIndexGrid items={indexItems} />
        ) : null}

        {/* 3) 뮤지컬 (띠배너 DB 연동) */}
        <SectionRow
          title="뮤지컬"
          subtitle="지금 예매/오픈 소식 & 화제의 공연"
          events={musicals}
        />

        {/* ✅ DB strip이 있으면 이미지 포함 띠배너로 노출 */}
        {musicalStrip ? (
          <CurationBanner
            title={musicalStrip.title}
            description={musicalStrip.description}
            imageUrl={musicalStrip.imageUrl}
            buttonText={musicalStrip.buttonText ?? "자세히보기"}
            category={musicalStrip.category}
            eventId={musicalStrip.eventId}
          />
        ) : null}

        {/* 4) 기타(클래식/연극) -> 배너 없이 푸터로 */}
        <SectionRow
          title="기타(클래식/연극)"
          subtitle="클래식 · 연극 · 오페라 등"
          events={etcEvents}
        />
      </main>

      <Footer />
    </div>
  );
}
