// app/magazine/[id]/page.tsx

import Header from "@/components/live/Header";
import CategoryBar from "@/components/live/CategoryBar";
import Footer from "@/components/live/Footer";

import Link from "next/link";
import { notFound } from "next/navigation";
import { normalizeStr } from "@/lib/date";
import { getLiveMagazineDetail } from "@/lib/liveApi";

type PageProps = {
  params: Promise<{ id: string }>;
};

type MagazineBase = {
  type?: "magazine" | string;
  title?: string;
  description?: string;
  category?: string;
  isActive?: boolean;
  order?: number;
};

type MagazineDetails = {
  heroUrl?: string;

  body?: string[] | string; // Body1
  body2?: string[] | string; // 우측 텍스트
  body3?: string[] | string; // 마무리 1

  sideImageUrl?: string; // 좌측 이미지 1
  sideImage2Url?: string; // 좌측 이미지 2

  // ✅ 추가
  sideImage3Url?: string; // 가로(16:9) 이미지
  body4?: string[] | string; // 마무리 2

  publishedAt?: string;
  author?: string;
  sourceLabel?: string;

  eventHref?: string;
};

function asStringArray(v: unknown): string[] {
  if (!v) return [];
  if (Array.isArray(v))
    return v.map((x) => String(x)).filter((s) => s.trim().length > 0);
  const s = String(v).trim();
  return s ? [s] : [];
}

export default async function MagazineDetailPage({ params }: PageProps) {
  const { id } = await params;

  // ✅ Firestore 직접 접근 X → 백엔드(=Redis 캐시) API 사용
  const data = await getLiveMagazineDetail(id);

  // getLiveMagazineDetail이 404면 { found:false } 반환하도록 만들어뒀으니 이걸로 처리
  if (!data || (data as any).found === false) return notFound();

  // 백엔드 응답 구조:
  // { ok:true, source, found:true, mag, details, others }
  const mag = (data as any).mag as MagazineBase | undefined;
  const details = ((data as any).details ?? {}) as MagazineDetails;
  const othersRaw = ((data as any).others ?? []) as Array<{
    id: string;
    title?: string;
    description?: string;
  }>;

  if (!mag) return notFound();
  if (mag?.isActive === false) return notFound();
  if (mag?.type && mag.type !== "magazine") return notFound();

  const title = normalizeStr(mag.title) || "(제목 없음)";
  const description = normalizeStr(mag.description);

  const heroUrl = normalizeStr(details.heroUrl);

  const side1 = normalizeStr(details.sideImageUrl);
  const side2 = normalizeStr(details.sideImage2Url);

  // ✅ 추가
  const side3 = normalizeStr(details.sideImage3Url);

  const body1 = asStringArray(details.body);
  const body2 = asStringArray(details.body2);
  const body3 = asStringArray(details.body3);

  // ✅ 추가
  const body4 = asStringArray(details.body4);

  const publishedAt = normalizeStr(details.publishedAt);
  const author = normalizeStr(details.author);
  const sourceLabel = normalizeStr(details.sourceLabel) || "Cangoroo Live";

  const eventHref = normalizeStr(details.eventHref);

  // ✅ others도 백엔드에서 받은 값 그대로 사용
  const others = othersRaw
    .filter((x) => x?.id && x.id !== id)
    .slice(0, 5)
    .map((x) => ({
      id: x.id,
      title: normalizeStr(x.title) || "(제목 없음)",
      description: normalizeStr(x.description),
    }));

  // ✅ 행간/문단 간격 “완전 통일” 유틸
  const Paragraphs = ({ items }: { items: string[] }) => {
    if (!items?.length) return null;
    return (
      <div className="text-[15px] leading-7 text-neutral-900">
        {items.map((p, idx) => (
          <p key={idx} className={idx === 0 ? "" : "mt-6"}>
            {/* 줄바꿈(엔터) 유지 */}
            <span className="whitespace-pre-line">{p}</span>
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Header />
      <CategoryBar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        {/* 1) HERO */}
        <section className="max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl border border-neutral-200/60 bg-neutral-100">
            {heroUrl ? (
              <img
                src={heroUrl}
                alt={title}
                className="h-[420px] w-full object-cover md:h-[520px]"
                loading="lazy"
              />
            ) : (
              <div className="h-[420px] w-full md:h-[520px]" />
            )}

            <div className="absolute inset-x-0 bottom-0">
              <div className="pointer-events-none h-40 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <div className="text-xs font-semibold text-white/80">
                  {sourceLabel}
                  {publishedAt ? ` · ${publishedAt}` : ""}
                  {author ? ` · By ${author}` : ""}
                </div>

                <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                  {title}
                </h1>

                {description ? (
                  <p className="mt-2 text-sm text-white/85">{description}</p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* 2) Body1 */}
        {body1.length > 0 ? (
          <section className="mt-8 max-w-5xl">
            <Paragraphs items={body1} />
          </section>
        ) : null}

        {/* 3) 좌측 이미지 2장 + 우측 Body2 */}
        <section className="mt-12 max-w-5xl">
          <div className="grid items-start gap-10 md:grid-cols-[520px_1fr]">
            {/* 좌측: 이미지 2장 */}
            <div className="grid gap-6 sm:grid-cols-2">
              {side1 ? (
                <div className="overflow-hidden rounded-3xl border border-neutral-200/60 bg-neutral-100">
                  <img
                    src={side1}
                    alt={`${title} 이미지 1`}
                    className="h-[340px] w-full object-cover"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}

              {side2 ? (
                <div className="overflow-hidden rounded-3xl border border-neutral-200/60 bg-neutral-100">
                  <img
                    src={side2}
                    alt={`${title} 이미지 2`}
                    className="h-[340px] w-full object-cover"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}
            </div>

            {/* 우측: Body2 */}
            <div className="min-w-0">
              {body2.length > 0 ? (
                <div className="text-[15px] leading-7 text-neutral-800">
                  {body2.map((p, idx) => (
                    <p key={idx} className={idx === 0 ? "" : "mt-6"}>
                      <span className="whitespace-pre-line">{p}</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-500">
                  본문을 추가하면 여기에 표시됩니다.
                </p>
              )}

              {eventHref ? (
                <div className="mt-8">
                  <Link
                    href={eventHref}
                    className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100"
                  >
                    공연 상세페이지로 이동 <span aria-hidden>↗</span>
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* 4) Body3 */}
        {body3.length > 0 ? (
          <section className="mt-12 max-w-5xl">
            <Paragraphs items={body3} />
          </section>
        ) : null}

        {/* ✅ 5) 가로 이미지(16:9) */}
        {side3 ? (
          <section className="mt-12 max-w-5xl">
            <div className="overflow-hidden rounded-3xl border border-neutral-200/60 bg-neutral-100">
              <img
                src={side3}
                alt={`${title} 가로 이미지`}
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
              />
            </div>
          </section>
        ) : null}

        {/* ✅ 6) Body4 */}
        {body4.length > 0 ? (
          <section className="mt-12 max-w-5xl">
            <Paragraphs items={body4} />
          </section>
        ) : null}

        {/* 7) 다른 매거진 */}
        {others.length > 0 ? (
          <section className="mt-16 max-w-5xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">다른 매거진</h2>
              <Link
                href="/magazine"
                className="text-sm font-semibold text-neutral-600 hover:text-neutral-900"
              >
                전체 보기 →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {others.map((x) => (
                <Link
                  key={x.id}
                  href={`/magazine/${x.id}`}
                  className="block rounded-2xl border border-neutral-200/60 bg-white p-4 hover:bg-neutral-50"
                >
                  <div className="text-sm font-bold">{x.title}</div>
                  {x.description ? (
                    <div className="mt-1 text-sm text-neutral-600">
                      {x.description}
                    </div>
                  ) : null}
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
