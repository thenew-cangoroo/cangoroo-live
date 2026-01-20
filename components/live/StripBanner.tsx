"use client";

type HubItem = {
  key: "live" | "fair" | "festival";
  label: string;
  desc: string;
};

const ITEMS: HubItem[] = [
  { key: "live", label: "캔고루 Live", desc: "뮤지컬 · 콘서트 · 내한" },
  { key: "fair", label: "캔고루 Fair", desc: "전시 · 박람회 · 팝업" },
  { key: "festival", label: "캔고루 Festival", desc: "지역축제 · 행사" },
];

export default function HubStripBanner() {
  const SIGNATURE = "#FF2D2D"; // 캔고루 시그니처 레드

  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-neutral-950">
      <div className="relative px-5 py-4 md:px-6">
        {/* 은은한 레드 글로우 */}
        <div
          className="pointer-events-none absolute -left-28 -top-24 h-56 w-56 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: SIGNATURE }}
        />

        <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* 설명 영역 */}
          <div className="text-white">
            <div className="text-sm font-semibold">
              캔고루, 지금 가볼 만한 문화 정보를 한 곳에 -
            </div>
            <div className="mt-1 text-xs text-white/60">
              Live · Fair · Festival 에서 확인하는 문화 큐레이션
            </div>
          </div>

          {/* 3개 다 “동일” 버튼(설명용) */}
          <div className="flex flex-wrap gap-2">
            {ITEMS.map((it) => (
              <div
                key={it.key}
                className={[
                  "inline-flex items-center gap-2 px-4 py-2",
                  "rounded-full",
                  "text-white",
                ].join(" ")}
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,45,45,0.95), rgba(255,45,45,0.8))",
                  boxShadow: "0 6px 18px rgba(255,45,45,0.25)",
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: "rgba(255,255,255,0.85)" }}
                />
                <span className="text-xs font-semibold">{it.label}</span>
                <span className="text-[11px] text-white/85">{it.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
