// lib/liveEventsData.ts
import { db } from "./firebaseAdmin";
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

/**
 * ✅ 상세 페이지용: 문서 1개
 */
export async function getLiveEventById(id: string): Promise<LiveEvent | null> {
  const ref = db.collection("live_events").doc(id);
  const snap = await ref.get();
  if (!snap.exists) return null;
  return {
    id: snap.id,
    ...(snap.data() as Omit<LiveEvent, "id">),
  };
}

export async function getLiveEventsByCategory(
  category: LiveEventCategory,
  limit = 8
): Promise<LiveEvent[]> {
  const snap = await db
    .collection("live_events")
    .where("isActive", "==", true)
    .where("category", "==", category)
    .orderBy("startDate", "asc")
    .limit(limit)
    .get();

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<LiveEvent, "id">),
  }));
}

/**
 * ✅ 메인(Home) 페이지용
 * - isActive: 전역 노출
 * - isFeatured/featuredRank: 메인 큐레이션 노출/강제순위
 */
export async function getFeaturedLiveEventsByCategory(
  category: LiveEventCategory,
  limit = 8
): Promise<LiveEvent[]> {
  const snap = await db
    .collection("live_events")
    .where("isActive", "==", true)
    .where("isFeatured", "==", true)
    .where("category", "==", category)
    .get();

  const events = snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<LiveEvent, "id">),
  }));

  // Firestore orderBy(featuredRank) 관련 인덱스/NULL 이슈 방지 → 서버에서 안전정렬
  events.sort((a, b) => {
    const ar =
      typeof a.featuredRank === "number"
        ? a.featuredRank
        : Number.MAX_SAFE_INTEGER;
    const br =
      typeof b.featuredRank === "number"
        ? b.featuredRank
        : Number.MAX_SAFE_INTEGER;
    if (ar !== br) return ar - br;

    const ak = safeStartKey(a);
    const bk = safeStartKey(b);
    if (ak !== bk) return ak - bk;

    return (a.title ?? "").localeCompare(b.title ?? "", "ko");
  });

  return events.slice(0, limit);
}

/**
 * ✅ 랜딩 페이지용: 전체 노출( isActive==true ) + 날짜순 유지
 */
export async function getLiveEventsForLanding(
  category: LiveEventCategory,
  limit = 200
): Promise<LiveEvent[]> {
  const snap = await db
    .collection("live_events")
    .where("isActive", "==", true)
    .where("category", "==", category)
    .orderBy("startDate", "asc")
    .limit(limit)
    .get();

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<LiveEvent, "id">),
  }));
}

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
