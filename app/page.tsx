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

// ✅ Firestore 직접 호출 제거 → 백엔드 API만 사용
import { getLiveHomePayload } from "../lib/liveHomeApi";

export default async function HomePage() {
  const { banners, sections, curations } = await getLiveHomePayload();

  const inbound = sections.inbound ?? [];
  const concerts = sections.concerts ?? [];
  const musicals = sections.musicals ?? [];
  const etcEvents = sections.etcEvents ?? [];

  const inboundMagazine = curations.inboundMagazine ?? null;
  const concertIndexCards = curations.concertIndexCards ?? [];
  const musicalStrip = curations.musicalStrip ?? null;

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

  // app/page.tsx 안에서, <MainBanner ...> 렌더하기 직전에 추가
  const safeBanners = (banners ?? []).map((b) => ({
    id: b.id,
    title: b.title ?? "", // ✅ 여기서 undefined 방지 (타입 에러 해결)
    subtitle: b.subtitle,
    dateRange: b.dateRange,
    venue: b.venue,
    imageUrl: b.imageUrl,
    panelTheme: b.panelTheme,
    ctaText: b.ctaText,
    ctaHref: b.ctaHref,
  }));

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Header />
      <CategoryBar />

      <main className="mx-auto max-w-6xl px-4 pb-20">
        <MainBanner banners={safeBanners} />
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
