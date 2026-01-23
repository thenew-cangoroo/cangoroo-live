import Header from "@/components/live/Header";
import CategoryBar from "@/components/live/CategoryBar";
import Footer from "@/components/live/Footer";

import LoadMoreGridSection from "@/components/live/LoadMoreGridSection";

import {
  sortOngoingByStartDate,
  sortUpcomingByStartDate,
  type LiveEvent, // ✅ 기존 프론트가 쓰던 LiveEvent 타입(필수 필드 버전)
} from "@/lib/liveEventsData";
import { getLiveEventStatus } from "@/lib/date";
import {
  LIVE_CATEGORY_CONFIG,
  isLandingCategoryKey,
} from "@/lib/liveCategoryConfig";

// ✅ 백엔드 API로 교체
import { getLiveCategoryEvents } from "@/lib/liveApi";

type PageProps = {
  params: Promise<{ category: string }>;
};

// ✅ API에서 온 이벤트(필드가 비어있을 수도 있음)를
// ✅ 기존 프론트 LiveEvent(필수 필드) 형태로 강제 변환
function normalizeEvent(raw: any, fallbackCategory: string): LiveEvent {
  return {
    id: String(raw?.id ?? ""),
    category: String(raw?.category ?? fallbackCategory ?? ""),
    title: String(raw?.title ?? ""),
    location: String(raw?.location ?? ""),
    startDate: String(raw?.startDate ?? ""), // 없으면 "" 처리
    endDate: raw?.endDate ? String(raw.endDate) : undefined,
    thumbUrl: String(raw?.thumbUrl ?? ""),
    // 나머지 필드들은 기존 타입에 있으면 그대로 추가 가능
    // (LiveEvent 타입이 index signature 없으면 여기서 안 넣는게 안전)
  } as LiveEvent;
}

export default async function LiveCategoryPage({ params }: PageProps) {
  const { category } = await params;
  const key = category;

  if (!isLandingCategoryKey(key)) {
    return (
      <div className="min-h-screen bg-white text-neutral-900">
        <Header />
        <CategoryBar />
        <main className="mx-auto max-w-6xl px-4 pb-20 pt-10">
          <h1 className="text-2xl font-bold">존재하지 않는 카테고리</h1>
          <p className="mt-2 text-sm text-neutral-600">
            받은 category: <b>{key}</b>
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  const config = LIVE_CATEGORY_CONFIG[key];

  // ✅ 기존: getLiveEventsForLanding(...) (Firestore 직접 접근)
  // ✅ 변경: 백엔드 API 호출
  const data = await getLiveCategoryEvents(config.dbCategory, 200);

  // ✅ API 응답 events -> 기존 프론트 LiveEvent 형태로 정규화
  const events: LiveEvent[] = (data.events ?? []).map((e: any) =>
    normalizeEvent(e, config.dbCategory)
  );

  // startDate 없는 데이터는 랜딩에서는 제외
  const valid = events.filter((e) => !!e.startDate);

  const ongoingRaw = valid.filter(
    (e) => getLiveEventStatus(e.startDate!, e.endDate) === "ongoing"
  );
  const upcomingRaw = valid.filter(
    (e) => getLiveEventStatus(e.startDate!, e.endDate) === "upcoming"
  );

  // ✅ 정렬 적용
  const ongoing = sortOngoingByStartDate(ongoingRaw);
  const upcoming = sortUpcomingByStartDate(upcomingRaw);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Header />
      <CategoryBar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold">{config.title}</h1>
          <p className="mt-2 text-sm text-neutral-600">{config.description}</p>
        </div>

        <LoadMoreGridSection
          title="진행중"
          items={ongoing}
          initialCount={12}
          step={8}
        />
        <LoadMoreGridSection
          title="오픈예정"
          items={upcoming}
          initialCount={12}
          step={8}
        />
      </main>

      <Footer />
    </div>
  );
}
