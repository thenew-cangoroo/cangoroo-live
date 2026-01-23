// lib/liveEventsData.ts

import {
  normalizeEndDate,
  normalizeStr,
  toDateKey,
  isFullDotDate,
} from "./date";

export type LiveEventCategory = "inbound" | "musical" | "concert" | "etc";

export type LiveEvent = {
  id: string;
  title: string;
  category: LiveEventCategory;
  startDate?: string; // "YYYY.MM.DD"
  endDate?: string; // "" | "YYYY.MM.DD" | "MM.DD"
  location?: string;
  thumbUrl?: string;

  // ✅ 전역 노출(랜딩/메인/상세 공통)
  isActive?: boolean;

  // ✅ 메인(Home) 전용 큐레이션
  isFeatured?: boolean;
  featuredRank?: number;
};

/* ------------------------------------------------------------------ */
/* Sorting Utils                                                      */
/* ------------------------------------------------------------------ */

function safeStartKey(e: LiveEvent) {
  const s = normalizeStr(e.startDate);
  if (!s || !isFullDotDate(s)) return Number.MAX_SAFE_INTEGER;
  try {
    return toDateKey(s);
  } catch {
    return Number.MAX_SAFE_INTEGER;
  }
}

function safeEndKey(e: LiveEvent) {
  const start = normalizeStr(e.startDate);
  const end = normalizeStr(e.endDate);

  if (!start || !isFullDotDate(start)) return Number.MAX_SAFE_INTEGER;

  const normalized = normalizeEndDate(start, end);
  if (!normalized) return Number.MAX_SAFE_INTEGER;

  try {
    return toDateKey(normalized);
  } catch {
    return Number.MAX_SAFE_INTEGER;
  }
}

export function sortUpcomingByStartDate(events: LiveEvent[]) {
  return [...events].sort((a, b) => {
    const ak = safeStartKey(a);
    const bk = safeStartKey(b);
    if (ak !== bk) return ak - bk;
    return (a.title ?? "").localeCompare(b.title ?? "", "ko");
  });
}

export function sortOngoingByStartDate(events: LiveEvent[]) {
  return [...events].sort((a, b) => {
    // (확장 여지) 곧 끝나는 순을 원하면 safeEndKey 기반으로 바꿀 수 있음
    const ak = safeStartKey(a);
    const bk = safeStartKey(b);
    if (ak !== bk) return ak - bk;
    return (a.title ?? "").localeCompare(b.title ?? "", "ko");
  });
}
