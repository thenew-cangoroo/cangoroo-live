import Link from "next/link";
import Header from "@/components/live/Header";
import CategoryBar from "@/components/live/CategoryBar";
import Footer from "@/components/live/Footer";

import { db } from "@/lib/firebaseAdmin";
import { normalizeStr } from "@/lib/date";

type CuratedMagazine = {
  type?: string; // "magazine"
  title?: string;
  description?: string;
  href?: string; // "/magazine/magazine_01"
  isActive?: boolean;
  order?: number;
  thumbs?: { thumbUrl?: string }[];
};

function asThumbs(v: unknown): string[] {
  if (!v) return [];
  if (Array.isArray(v)) {
    return v
      .map((x) => (x && typeof x === "object" ? (x as any).thumbUrl : ""))
      .map((x) => String(x || "").trim())
      .filter(Boolean);
  }
  return [];
}

export default async function MagazineLandingPage() {
  // ✅ live_curations에서 type=magazine + isActive=true만
  const snap = await db
    .collection("live_curations")
    .where("type", "==", "magazine")
    .where("isActive", "==", true)
    .get();

  const items = snap.docs
    .map((d) => {
      const data = d.data() as CuratedMagazine;
      return {
        id: d.id,
        title: normalizeStr(data.title) || "(제목 없음)",
        description: normalizeStr(data.description),
        href: normalizeStr(data.href) || `/magazine/${d.id}`,
        order: typeof data.order === "number" ? data.order : 9999,
        thumbs: asThumbs(data.thumbs),
      };
    })
    .sort((a, b) => a.order - b.order); // order로 정렬

  const top5 = items.slice(0, 5);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Header />
      <CategoryBar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
          캔고루 매거진
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          내한/뮤지컬/콘서트 소식을 기사 형태로 빠르게 정리했어요.
        </p>

        {/* ✅ 상단: 최신/추천 1개 크게 */}
        {items[0] ? (
          <Link
            href={items[0].href}
            className="mt-6 block overflow-hidden rounded-3xl border border-neutral-200/80 bg-white hover:bg-neutral-50"
          >
            <div className="grid gap-0 md:grid-cols-[1.2fr_1fr]">
              <div className="bg-neutral-100 p-3">
                <div className="grid aspect-[16/9] grid-cols-6 grid-rows-6 gap-2 overflow-hidden rounded-2xl">
                  <div className="col-span-4 row-span-6 overflow-hidden rounded-xl bg-neutral-200">
                    {items[0].thumbs[0] ? (
                      <img
                        src={items[0].thumbs[0]}
                        alt={items[0].title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>
                  <div className="col-span-2 row-span-3 overflow-hidden rounded-xl bg-neutral-200">
                    {items[0].thumbs[1] ? (
                      <img
                        src={items[0].thumbs[1]}
                        alt={items[0].title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>
                  <div className="col-span-2 row-span-3 overflow-hidden rounded-xl bg-neutral-200">
                    {items[0].thumbs[2] ? (
                      <img
                        src={items[0].thumbs[2]}
                        alt={items[0].title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 p-6">
                <div>
                  <div className="text-xs font-semibold text-neutral-500">
                    캔고루 매거진
                  </div>
                  <div className="mt-2 text-xl font-bold leading-snug">
                    {items[0].title}
                  </div>
                  {items[0].description ? (
                    <p className="mt-2 text-sm text-neutral-600">
                      {items[0].description}
                    </p>
                  ) : null}
                </div>

                <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-semibold text-white">
                  매거진 읽기 <span aria-hidden>→</span>
                </div>
              </div>
            </div>
          </Link>
        ) : (
          <div className="mt-6 rounded-3xl border border-neutral-200/60 bg-neutral-50 p-6 text-sm text-neutral-600">
            아직 등록된 매거진이 없습니다.
          </div>
        )}

        {/* ✅ 목록: 제목 5개 */}
        {top5.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-lg font-bold">최근 매거진</h2>
            <div className="mt-4 space-y-3">
              {top5.map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  className="flex items-center justify-between rounded-2xl border border-neutral-200/70 bg-white px-5 py-4 hover:bg-neutral-50"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{m.title}</div>
                    {m.description ? (
                      <div className="mt-1 truncate text-sm text-neutral-600">
                        {m.description}
                      </div>
                    ) : null}
                  </div>
                  <span className="ml-4 shrink-0 text-neutral-400">→</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
