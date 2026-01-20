import Header from "@/components/live/Header";
import CategoryBar from "@/components/live/CategoryBar";
import Footer from "@/components/live/Footer";

import LoadMoreGridSection from "@/components/live/LoadMoreGridSection";

import {
  getLiveEventsForLanding,
  sortOngoingByStartDate,
  sortUpcomingByStartDate,
} from "@/lib/liveEventsData";
import { getLiveEventStatus } from "@/lib/date";
import {
  LIVE_CATEGORY_CONFIG,
  isLandingCategoryKey,
} from "@/lib/liveCategoryConfig";

type PageProps = {
  params: Promise<{ category: string }>;
};

export default async function LiveCategoryPage({ params }: PageProps) {
  // ✅ Next 15: params가 Promise로 오는 케이스 대응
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
  const events = await getLiveEventsForLanding(config.dbCategory, 200);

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
