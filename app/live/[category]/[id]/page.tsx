import Header from "@/components/live/Header";
import CategoryBar from "@/components/live/CategoryBar";
import Footer from "@/components/live/Footer";

import { db } from "@/lib/firebaseAdmin";
import { normalizeEndDate, normalizeStr } from "@/lib/date";
import { notFound } from "next/navigation";

import { TICKET_VENDORS } from "@/lib/ticketVendors";

type PageProps = {
  // Next 15: params가 Promise로 오는 케이스 대응
  params: Promise<{ category: string; id: string }>;
};

type LiveEventBase = {
  title?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  thumbUrl?: string;
  isActive?: boolean;
};

type LiveEventDetails = {
  summary?: string;
  priceText?: string[] | string;
  officialUrl?: string;
  highlightImages?: string[] | string;
  detailImages?: string[] | string;
  ticketInfo?: string[] | string;
  heroUrl?: string;
  runningTime?: string;
  ageLimit?: string;

  // ✅ 추가: 예매처 링크들 (array of map)
  ticketLinks?: { vendor?: string; url?: string }[] | any;
};

// ✅ vendor 타입 (lib 상수 기반으로 안전하게)
type TicketVendor = keyof typeof TICKET_VENDORS;

function isTicketVendor(v: string): v is TicketVendor {
  return v in TICKET_VENDORS;
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[72px_1fr] items-start gap-4">
      <div className="text-sm font-semibold text-neutral-500">{label}</div>
      <div className="text-sm text-neutral-900">{value}</div>
    </div>
  );
}

function TicketVendorIconButton({
  vendor,
  url,
}: {
  vendor: TicketVendor;
  url: string;
}) {
  const meta = TICKET_VENDORS[vendor];

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${meta.label}에서 예매하기`}
      title={`${meta.label}에서 예매하기`}
      className="inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white shadow-sm transition hover:shadow-md"
    >
      {/* 외부 이미지 URL이라 <img>가 가장 간단/안정적 */}
      <img
        src={meta.logoUrl}
        alt={meta.label}
        className="h-full w-full object-contain "
        loading="lazy"
      />
    </a>
  );
}

function normalizeDotDate(input?: string) {
  const s = normalizeStr(input);
  if (!s) return "";
  return s.includes("-") ? s.replaceAll("-", ".") : s;
}

function formatDateRange(startDate?: string, endDate?: string) {
  const start = normalizeDotDate(startDate);
  const end = normalizeDotDate(endDate);

  if (!start && !end) return "";
  if (start && !end) return start;
  if (!start && end) return end;

  // endDate가 "MM.DD"로 들어오는 케이스 보정
  const normalizedEnd = normalizeEndDate(start, end) ?? end;
  if (start === normalizedEnd) return start;
  return `${start} ~ ${normalizedEnd}`;
}

function asStringArray(v: unknown): string[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.map((x) => String(x)).filter(Boolean);
  return [String(v)].filter(Boolean);
}

// ✅ ticketLinks 안전 파서 (배열/맵 구조 섞여도 최대한 살려줌)
function parseTicketLinks(
  input: unknown
): { vendor: TicketVendor; url: string }[] {
  if (!input) return [];

  // 1) 정석: array of map
  if (Array.isArray(input)) {
    return input
      .map((x) => ({
        vendor: String((x as any)?.vendor ?? "").trim(),
        url: normalizeStr((x as any)?.url) ?? "",
      }))
      .filter((x) => x.url && x.vendor && isTicketVendor(x.vendor))
      .map((x) => ({ vendor: x.vendor as TicketVendor, url: x.url }));
  }

  // 2) 혹시 옛날 방식: map { vendorKey: url } 또는 map { vendorKey: [url...] }
  if (typeof input === "object") {
    const obj = input as Record<string, any>;
    const out: { vendor: TicketVendor; url: string }[] = [];

    for (const [k, v] of Object.entries(obj)) {
      const vendor = String(k).trim();
      if (!isTicketVendor(vendor)) continue;

      if (typeof v === "string") {
        const url = normalizeStr(v);
        if (url) out.push({ vendor, url });
      } else if (Array.isArray(v)) {
        const first = normalizeStr(v[0]);
        if (first) out.push({ vendor, url: first });
      }
    }

    return out;
  }

  return [];
}

export default async function LiveEventDetailPage({ params }: PageProps) {
  const { category, id } = await params;

  const eventRef = db.collection("live_events").doc(id);
  const eventSnap = await eventRef.get();

  if (!eventSnap.exists) return notFound();

  const event = eventSnap.data() as LiveEventBase;

  // ✅ 전역 off면 상세도 404 처리
  if (event?.isActive === false) return notFound();

  // ✅ URL category와 문서 category가 다르면 404
  if (event?.category && event.category !== category) return notFound();

  const detailsSnap = await eventRef.collection("details").doc("main").get();
  const details = (
    detailsSnap.exists ? (detailsSnap.data() as LiveEventDetails) : {}
  ) as LiveEventDetails;

  const title = event.title ?? "(제목 없음)";
  const location = normalizeStr(event.location);
  const dateText = formatDateRange(event.startDate, event.endDate);

  const summary = normalizeStr(details.summary);
  const priceLines = asStringArray(details.priceText);
  const officialUrl = normalizeStr(details.officialUrl);
  const heroUrl = normalizeStr(details.heroUrl);
  const heroImage = heroUrl || normalizeStr(event.thumbUrl);

  const highlightImages = asStringArray(details.highlightImages);
  const detailImages = asStringArray(details.detailImages);
  const ticketInfoLines = asStringArray(details.ticketInfo);

  const runningTime = normalizeStr(details.runningTime);
  const ageLimit = normalizeStr(details.ageLimit);

  // ✅ ticketLinks 파싱
  const ticketLinks = parseTicketLinks(details.ticketLinks);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <Header />
      <CategoryBar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        {/* ✅ 상단~하단 섹션의 기준 폭 통일 */}
        <div className="max-w-5xl">
          {/* 상단: 포스터 + 기본 정보 */}
          <section className="grid gap-8 md:grid-cols-[320px_1fr] items-start">
            {/* 포스터 */}
            <div className="self-start">
              <div className="h-[427px] w-[320px] overflow-hidden rounded-3xl border border-neutral-200/60 bg-neutral-100">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt={title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-full w-full" />
                )}
              </div>
            </div>

            {/* 우측 정보 패널: 포스터 높이와 동일하게 고정 */}
            <div className="h-[427px] rounded-3xl border border-neutral-200/60 bg-white p-7">
              <div className="flex h-full flex-col">
                {/* 상단 타이틀 */}
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                    {title}
                  </h1>
                </div>

                <div className="mt-4 h-px w-full bg-neutral-200/70" />

                {/* ✅ 중간 내용 */}
                <div className="mt-5 flex-1">
                  {/* 공연정보 2행 2열 */}
                  <div className="grid gap-x-10 gap-y-3 md:grid-cols-2">
                    <MetaRow label="장소" value={location || "-"} />
                    <MetaRow label="관람시간" value={runningTime || "-"} />
                    <MetaRow label="기간" value={dateText || "-"} />
                    <MetaRow label="관람등급" value={ageLimit || "-"} />
                  </div>

                  {/* ✅ 구분선 */}
                  <div className="mt-5 h-px w-full bg-neutral-200/70" />

                  {/* 가격/예매 */}
                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    <div>
                      <div className="text-sm font-bold text-neutral-900">
                        가격
                      </div>
                      <div className="mt-3 space-y-1 text-sm text-neutral-900">
                        {priceLines.length === 0 ? (
                          <div className="text-neutral-500">-</div>
                        ) : (
                          priceLines.map((line, idx) => (
                            <div key={idx} className="leading-6">
                              {line}
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-neutral-900">
                        예매
                      </div>
                      <div className="mt-3 space-y-1 text-sm text-neutral-900">
                        {ticketInfoLines.length === 0 ? (
                          <div className="text-neutral-500">-</div>
                        ) : (
                          ticketInfoLines.map((line, idx) => (
                            <div key={idx} className="leading-6">
                              {line}
                            </div>
                          ))
                        )}
                      </div>

                      {/* ✅ 예매처 아이콘들 */}
                      {ticketLinks.length > 0 ? (
                        <div className="mt-5">
                          <div className="text-sm font-bold text-neutral-900">
                            예매처
                          </div>
                          <div className="mt-3 flex flex-wrap gap-3">
                            {ticketLinks.map((t) => (
                              <TicketVendorIconButton
                                key={`${t.vendor}-${t.url}`}
                                vendor={t.vendor}
                                url={t.url}
                              />
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 하이라이트 이미지 (가로 스크롤) */}
          {highlightImages.length > 0 ? (
            <section className="mt-10">
              <h2 className="text-lg font-bold">하이라이트</h2>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {highlightImages.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="h-46 w-46 flex-none overflow-hidden rounded-2xl border border-neutral-200/60 bg-neutral-100"
                  >
                    <img
                      src={url}
                      alt={`${title} 하이라이트 ${idx + 1}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 상세 이미지 */}
          {detailImages.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-lg font-bold">상세 정보</h2>

              <div className="mt-4 space-y-8">
                {detailImages.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="max-w-3xl overflow-hidden rounded-2xl"
                  >
                    <img
                      src={url}
                      alt={`${title} 상세 ${idx + 1}`}
                      className="h-auto w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* 아무 것도 없을 때 */}
          {!summary &&
          highlightImages.length === 0 &&
          detailImages.length === 0 ? (
            <section className="mt-10 rounded-3xl border border-neutral-200/60 bg-neutral-50 p-6 text-sm text-neutral-600">
              상세 정보(요약/하이라이트/이미지)는 추후 DB에 채워넣으면 여기에
              표시됩니다.
            </section>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}
