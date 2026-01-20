import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const PINK = "#ff8a8a";

  return (
    <header className="sticky top-0 z-50 border-b border-pink-200/60 bg-[#FFF2F5]">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        {/* 로고 + 타이틀 (홈 이동) */}
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-90 transition"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl bg-white">
            <Image
              src="https://gi.esmplus.com/jjumang/cangoroolive/640x640.jpg"
              alt="캔고루 로고"
              fill
              className="object-contain"
              priority
            />
          </div>

          <div className="leading-tight">
            <div className="text-sm font-semibold text-neutral-900">
              캔고루 Live
            </div>
            <div className="text-[11px] text-neutral-600">
              뮤지컬 · 콘서트 · 내한
            </div>
          </div>
        </Link>

        {/* 검색 */}
        <div
          className="
            ml-auto
            flex
            w-full
            max-w-xs
            items-center
            gap-2
            rounded-xl
            border border-pink-200/60
            bg-white
            px-3
            py-2
          "
        >
          <span className="text-neutral-400">🔎</span>
          <input
            placeholder="공연명 / 아티스트 / 지역 검색"
            className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
        </div>
      </div>
    </header>
  );
}
