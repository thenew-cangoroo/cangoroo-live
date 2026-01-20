import Link from "next/link";

type Props = {
  title: string;
  description?: string;
  imageUrl?: string;
  buttonText?: string;

  // ✅ 추가
  category: string;
  eventId: string;
};

export default function CurationBanner({
  title,
  description,
  imageUrl,
  buttonText = "큐레이션 전체",
  category,
  eventId,
}: Props) {
  const to = `/live/${category}/${eventId}`;

  return (
    <section className="mt-6 overflow-hidden rounded-3xl border border-neutral-200/80 bg-white">
      <Link
        href={to}
        className="block"
        aria-label={`${title} 상세 페이지로 이동`}
      >
        <div className="relative h-[110px] md:h-[120px]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-100" />
          )}

          {/* 오버레이 (텍스트 가독성) */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/0" />

          <div className="relative flex h-full items-center justify-between gap-4 px-6">
            <div>
              <div className="text-sm font-bold text-white">{title}</div>
              {description ? (
                <div className="mt-1 text-xs text-white/80">{description}</div>
              ) : null}
            </div>

            <div className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900">
              {buttonText}
            </div>
          </div>
        </div>
      </Link>
    </section>
  );
}
