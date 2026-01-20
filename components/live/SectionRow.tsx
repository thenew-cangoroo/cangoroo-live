// components/live/SectionRow.tsx

import Link from "next/link";

type EventItem = {
  id: string;
  title: string;
  category?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  thumbUrl?: string;
};

type Props = {
  title: string;
  subtitle?: string;
  events: EventItem[];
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

export default function SectionRow({ title, subtitle, events }: Props) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>
          ) : null}
        </div>

        <button className="text-sm font-semibold text-neutral-700 hover:text-neutral-900">
          더보기 →
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {events.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-neutral-200/60 bg-white transition hover:shadow-sm"
          >
            <Link
              href={item.category ? `/live/${item.category}/${item.id}` : "#"}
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
                        {meta.location || <span className="opacity-0">-</span>}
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
    </section>
  );
}
