"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Banner = {
  id: string;
  title: string;
  subtitle?: string;
  dateRange?: string;
  venue?: string;
  imageUrl?: string;
  panelTheme?: string;
  ctaText?: string;
  ctaHref?: string;
};

export default function MainBanner({ banners }: { banners: Banner[] }) {
  // ✅ 활성 배너만 + 이미지 있는 것만 (안전)
  const items = useMemo(() => {
    const arr = Array.isArray(banners) ? banners : [];
    return arr.filter((b) => !!b?.imageUrl && !!b?.title);
  }, [banners]);

  const [index, setIndex] = useState(0);

  // ✅ 자동 롤링 설정값
  const INTERVAL_MS = 5000;

  // ✅ 유저가 도트/버튼 눌렀을 때 잠깐 자동롤링 멈추기
  const pauseRef = useRef(false);
  const pauseTimerRef = useRef<number | null>(null);

  const count = items.length;
  const active = items[index];

  // 데이터 0개/1개 처리
  useEffect(() => {
    if (count === 0) return;
    if (index > count - 1) setIndex(0);
  }, [count, index]);

  // ✅ 자동 롤링
  useEffect(() => {
    if (count <= 1) return;

    const t = window.setInterval(() => {
      if (pauseRef.current) return;
      setIndex((prev) => (prev + 1) % count);
    }, INTERVAL_MS);

    return () => window.clearInterval(t);
  }, [count]);

  // ✅ 유저 인터랙션 시 잠깐 멈추기
  const pauseAuto = (ms = 8000) => {
    pauseRef.current = true;
    if (pauseTimerRef.current) window.clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = window.setTimeout(() => {
      pauseRef.current = false;
    }, ms);
  };

  // ✅ 도트 클릭
  const goTo = (i: number) => {
    pauseAuto();
    setIndex(i);
  };

  // 배너 없을 때
  if (!active) {
    return (
      <section className="mt-1 overflow-hidden rounded-3xl border bg-neutral-900">
        <div className="p-8 text-white">
          live_banners 데이터가 없습니다 (Firestore 확인)
        </div>
      </section>
    );
  }

  return (
    <section className="mt-1 overflow-hidden rounded-3xl border bg-neutral-950">
      <div className="relative min-h-[320px] md:min-h-[420px]">
        {/* ✅ 배경 이미지들 (페이드 전환) */}
        {items.map((b, i) => (
          <div
            key={b.id ?? i}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `url(${b.imageUrl || ""})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ))}

        {/* ✅ 가독성 오버레이(고정) */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/25 to-black/0" />
        <div className="absolute inset-0 bg-black/10" />

        {/* ✅ 텍스트 오버레이 */}
        <div className="relative z-10 flex min-h-[320px] flex-col px-7 md:min-h-[420px] md:px-12">
          <div className="my-auto max-w-[440px] text-white">
            <div className="text-3xl font-extrabold tracking-tight md:text-4xl">
              {active.title}
            </div>

            {active.subtitle ? (
              <div className="mt-3 text-sm text-white/80 md:text-base">
                {active.subtitle}
              </div>
            ) : null}

            {/* ✅ 일정/장소 */}
            {active.dateRange || active.venue ? (
              <div className="mt-4 flex flex-col gap-1 text-sm text-white/80">
                {active.dateRange ? <div>{active.dateRange}</div> : null}
                {active.venue ? <div>{active.venue}</div> : null}
              </div>
            ) : null}

            <div className="mt-6 flex items-center gap-3">
              <a
                href={active.ctaHref || "#"}
                onClick={() => pauseAuto()}
                className="inline-flex items-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-white/90"
              >
                {active.ctaText || "자세히 보기"}
              </a>
            </div>

            {/* ✅ 도트: 버튼 밑 (배너 개수만큼 자동 생성) */}
            <div className="mt-5 flex items-center gap-3">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`배너 ${i + 1} 보기`}
                  onClick={() => goTo(i)}
                  className={`h-2 w-2 rounded-full transition ${
                    i === index ? "bg-white" : "bg-white/30 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
