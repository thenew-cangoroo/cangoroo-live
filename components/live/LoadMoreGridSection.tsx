// components/live/LoadMoreGridSection.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { LiveEvent } from "@/lib/liveEventsData";

type Props = {
  title: string;
  items: LiveEvent[];
  initialCount?: number;
  step?: number;
};

function normalizeDate(input?: string) {
  const s = input?.trim();
  if (!s) return "";
  if (s.includes("-")) return s.replaceAll("-", ".");
  return s;
}

function formatDateRange(startDate?: string, endDate?: string) {
  const start = normalizeDate(startDate);
  const end = normalizeDate(endDate);

  if (!start && !end) return "";
  if (start && !end) return start;
  if (!start && end) return end;
  if (start === end) return start;
  return `${start} ~ ${end}`;
}

function getMetaLines(location?: string, startDate?: string, endDate?: string) {
  return {
    location: location?.trim() ?? "",
    date: formatDateRange(startDate, endDate),
  };
}

export default function LoadMoreGridSection({
  title,
  items,
  initialCount = 12,
  step = 8,
}: Props) {
  const [visible, setVisible] = useState(initialCount);

  const sliced = useMemo(() => items.slice(0, visible), [items, visible]);
  const canMore = visible < items.length;

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <div className="text-sm text-neutral-500">{items.length}개</div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200/60 bg-neutral-50 p-6 text-sm text-neutral-600">
          표시할 이벤트가 없습니다.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {sliced.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-neutral-200/60 bg-white transition hover:shadow-sm"
              >
                <Link
                  href={`/live/${item.category}/${item.id}`}
                  className="block"
                  aria-label={`${item.title} 상세 보기`}
                >
                  {item.thumbUrl ? (
                    <div className="aspect-[4/3] w-full bg-neutral-100">
                      <img
                        src={item.thumbUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] w-full bg-neutral-100" />
                  )}

                  <div className="bg-neutral-50 p-3">
                    <div className="line-clamp-1 text-sm font-semibold">
                      {item.title}
                    </div>

                    {(() => {
                      const meta = getMetaLines(
                        item.location,
                        item.startDate,
                        item.endDate
                      );
                      return (
                        <div className="mt-1 min-h-[2.25rem] text-xs text-neutral-500">
                          <div className="line-clamp-1">
                            {meta.location || (
                              <span className="opacity-0">-</span>
                            )}
                          </div>
                          <div className="line-clamp-1">
                            {meta.date || <span className="opacity-0">-</span>}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {canMore ? (
            <div className="mt-5 flex justify-center">
              <button
                onClick={() =>
                  setVisible((v) => Math.min(v + step, items.length))
                }
                className="rounded-full border border-neutral-300 px-5 py-2 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
              >
                더보기 ( +{Math.min(step, items.length - visible)} )
              </button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
