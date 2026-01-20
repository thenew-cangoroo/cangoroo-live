// components/live/CurationMagazineBanner.tsx

import Link from "next/link";

type Props = {
  label?: string; // 예: "캔고루 매거진"
  title: string;
  description?: string;
  images: { src: string; alt?: string }[]; // 3~5장 권장
  href: string;
};

export default function CurationMagazineBanner({
  label = "캔고루 매거진",
  title,
  description,
  images,
  href,
}: Props) {
  const pics = images.filter((i) => !!i?.src).slice(0, 5);

  return (
    <section className="mt-6 overflow-hidden rounded-3xl border border-neutral-200/80 bg-white">
      <div className="grid gap-0 md:grid-cols-[1.2fr_1fr]">
        {/* 콜라주 영역 */}
        <div className="bg-neutral-100 p-3">
          <div className="grid aspect-[16/9] grid-cols-6 grid-rows-6 gap-2 overflow-hidden rounded-2xl">
            {/* 큰 썸네일 */}
            <div className="col-span-4 row-span-6 overflow-hidden rounded-xl bg-neutral-200">
              {pics[0]?.src ? (
                <img
                  src={pics[0].src}
                  alt={pics[0].alt ?? title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : null}
            </div>

            {/* 오른쪽 작은 2장 */}
            <div className="col-span-2 row-span-3 overflow-hidden rounded-xl bg-neutral-200">
              {pics[1]?.src ? (
                <img
                  src={pics[1].src}
                  alt={pics[1].alt ?? title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : null}
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-xl bg-neutral-200">
              {pics[2]?.src ? (
                <img
                  src={pics[2].src}
                  alt={pics[2].alt ?? title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : null}
            </div>

            {/* 아래쪽 미세 포인트(있으면) */}
            {pics[3]?.src ? (
              <div className="col-span-6 row-span-0 hidden" />
            ) : null}
          </div>
        </div>

        {/* 텍스트 영역 */}
        <div className="flex flex-col justify-between gap-4 p-6">
          <div>
            <div className="text-xs font-semibold text-neutral-500">
              {label}
            </div>
            <h3 className="mt-2 text-lg font-bold leading-snug md:text-xl">
              {title}
            </h3>
            {description ? (
              <p className="mt-2 text-sm text-neutral-600">{description}</p>
            ) : null}
          </div>

          <Link
            href={href}
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            매거진 읽기 <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
