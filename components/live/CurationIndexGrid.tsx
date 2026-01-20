// components/live/CurationIndexGrid.tsx

import Link from "next/link";

type IndexItem = {
  id: string;
  title: string;
  meta?: string; // 예: "2026.03.15"
  imageUrl?: string;

  // ✅ 새로 추가 (DB에서 index_* 문서에 넣은 값)
  category: string; // "concert" | "musical" | ...
  eventId: string; // "concert_01" | "musical_09" | ...
};

type Props = {
  title?: string;
  items: IndexItem[]; // 6개 권장
};

export default function CurationIndexGrid({ title, items }: Props) {
  const list = items.slice(0, 6);

  return (
    <section className="mt-6">
      {title ? (
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-semibold text-neutral-800">{title}</div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((it) => {
          const Card = (
            <article className="group relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100">
              {/* 배경 이미지 */}
              {it.imageUrl ? (
                <img
                  src={it.imageUrl}
                  alt={it.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              ) : null}

              {/* 오버레이 */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/10" />

              {/* 텍스트 */}
              <div className="relative flex h-[92px] flex-col justify-center px-5">
                <div className="line-clamp-1 text-base font-bold text-white">
                  {it.title}
                </div>
                {it.meta ? (
                  <div className="mt-1 line-clamp-1 text-xs text-white/80">
                    {it.meta}
                  </div>
                ) : null}
              </div>

              {/* 미세한 hover */}
              <div className="absolute inset-0 opacity-0 transition group-hover:opacity-100">
                <div className="absolute inset-0 bg-white/5" />
              </div>
            </article>
          );

          // ✅ eventId 없으면 (운영 실수) 클릭 막기
          if (!it.eventId || !it.category) {
            return (
              <div key={it.id} className="cursor-not-allowed opacity-60">
                {Card}
              </div>
            );
          }

          return (
            <Link
              key={it.id}
              href={`/live/${it.category}/${it.eventId}`}
              className="block"
              aria-label={`${it.title} 상세 페이지로 이동`}
            >
              {Card}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
