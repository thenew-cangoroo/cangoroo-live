// lib/liveCurationsData.ts
import { liveApiFetch } from "./liveApiClient";

export type LiveCurationType = "magazine" | "index" | "strip";
export type LiveCurationCategory = "inbound" | "concert" | "musical" | "etc";

export type LiveIndexDoc = {
  id: string;
  type: "index";
  category: LiveCurationCategory;
  title: string;
  meta?: string;
  imageUrl?: string;
  eventId: string;
  href?: string;
  order?: number;
  isActive: boolean;
};

export type LiveMagazineDoc = {
  id: string;
  type: "magazine";
  category: LiveCurationCategory;
  title: string;
  description?: string;
  href?: string;
  thumbs: { thumbUrl: string; alt?: string }[]; // 3장 이상 권장
  order?: number;
  isActive: boolean;

  // ✅ 기존 로직에서 쓰던 필드(백엔드/DB에 있을 수 있어서 옵션으로 추가)
  isFeatured?: boolean;
  featuredRank?: number;
};

export type LiveStripDoc = {
  id: string;
  type: "strip";
  category: LiveCurationCategory;
  title: string;
  description?: string;
  imageUrl?: string;
  eventId: string;
  href?: string;
  buttonText?: string;
  order?: number;
  isActive: boolean;
};

function orderValue(d: any) {
  const v = d?.order;
  return typeof v === "number" ? v : 9999;
}

function buildCurationsQuery(
  params: Record<string, string | number | boolean | undefined>
) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

/**
 * ✅ (1순위) curations 전용 endpoint가 있으면 그걸 사용
 * ✅ (2순위) /api/live/home 응답에 curations가 있으면 거기서 파싱
 * ✅ (3순위) 아무 것도 없으면 빈값 반환
 *
 * 응답 형태는 프로젝트마다 다를 수 있어서 아래를 모두 수용:
 * - { ok: true, items: [...] }
 * - { ok: true, data: [...] }
 * - { ok: true, curations: [...] }
 * - [...] (배열 단독)
 */
async function fetchCurationsAny<T>(path: string): Promise<T[]> {
  try {
    const res = await liveApiFetch<any>(path, {
      // 캐싱 정책은 3단계에서 통일할 거라 지금은 기본값 유지
      // next: { revalidate: 60 },
    });

    if (Array.isArray(res)) return res as T[];
    if (res?.ok === false) return [];
    if (Array.isArray(res?.items)) return res.items as T[];
    if (Array.isArray(res?.data)) return res.data as T[];
    if (Array.isArray(res?.curations)) return res.curations as T[];
    return [];
  } catch {
    return [];
  }
}

/**
 * home payload에서 curations를 뽑는 fallback
 * (home에 curations가 없다면 그냥 빈 값)
 */
function pickCurationsFromHome<T>(
  home: any,
  type: LiveCurationType,
  category: LiveCurationCategory
): T[] {
  // 가능한 구조들을 최대한 넓게 대응
  // 1) home.curations: [ ... ]
  const c1 = home?.curations;
  if (Array.isArray(c1)) {
    return c1.filter(
      (x: any) =>
        x?.type === type && x?.category === category && x?.isActive === true
    ) as T[];
  }

  // 2) home.curations[category]: { index:[], magazine:[], strip:[] } 또는 배열
  const c2 = home?.curations?.[category];
  if (c2) {
    if (Array.isArray(c2)) {
      return c2.filter(
        (x: any) => x?.type === type && x?.isActive === true
      ) as T[];
    }
    const bucket = c2?.[type];
    if (Array.isArray(bucket)) {
      return bucket.filter((x: any) => x?.isActive === true) as T[];
    }
  }

  return [];
}

async function fetchHomePayloadAny(): Promise<any | null> {
  try {
    const home = await liveApiFetch<any>("/api/live/home");
    return home ?? null;
  } catch {
    return null;
  }
}

/**
 * ✅ 인덱스 카드 6개 가져오기 (문서 1개 = 카드 1개)
 * - 기존 시그니처 유지
 * - 내부: Firebase → API
 */
export async function getActiveIndexCards(
  category: LiveCurationCategory,
  limitCount = 6
): Promise<LiveIndexDoc[]> {
  // 1) 전용 API 먼저 시도 (있으면 이게 제일 정확)
  const qs = buildCurationsQuery({
    type: "index",
    category,
    isActive: true,
    limit: limitCount,
  });
  const fromApi = await fetchCurationsAny<LiveIndexDoc>(
    `/api/live/curations?${qs}`
  );

  if (fromApi.length > 0) {
    // 혹시 정렬이 안되어 올 수 있으니 방어 정렬
    return [...fromApi]
      .sort((a, b) => orderValue(a) - orderValue(b))
      .slice(0, limitCount);
  }

  // 2) home payload에서 파싱 fallback
  const home = await fetchHomePayloadAny();
  if (home) {
    const picked = pickCurationsFromHome<LiveIndexDoc>(home, "index", category);
    if (picked.length > 0) {
      return [...picked]
        .sort((a, b) => orderValue(a) - orderValue(b))
        .slice(0, limitCount);
    }
  }

  // 3) 아무 것도 없으면 빈 배열
  return [];
}

/**
 * ✅ 매거진 배너 1개 가져오기 (활성 중 1개)
 * - 기존 로직(Featured 우선) 유지
 * - 내부: Firebase → API
 */
export async function getActiveMagazine(
  category: LiveCurationCategory
): Promise<LiveMagazineDoc | null> {
  // 1) 전용 API 시도
  const qs = buildCurationsQuery({
    type: "magazine",
    category,
    isActive: true,
  });
  const list = await fetchCurationsAny<LiveMagazineDoc>(
    `/api/live/curations?${qs}`
  );

  if (list.length > 0) {
    const active = list.filter((x) => x?.isActive === true);

    // featured 우선
    const featured = active
      .filter((x) => x?.isFeatured === true)
      .sort((a, b) => (a.featuredRank ?? 9999) - (b.featuredRank ?? 9999));

    if (featured.length > 0) return featured[0];

    // fallback: order 1위
    const fallback = [...active].sort((a, b) => orderValue(a) - orderValue(b));
    return fallback[0] ?? null;
  }

  // 2) home payload fallback
  const home = await fetchHomePayloadAny();
  if (home) {
    const picked = pickCurationsFromHome<LiveMagazineDoc>(
      home,
      "magazine",
      category
    );

    if (picked.length > 0) {
      const featured = picked
        .filter((x) => x?.isFeatured === true)
        .sort((a, b) => (a.featuredRank ?? 9999) - (b.featuredRank ?? 9999));

      if (featured.length > 0) return featured[0];

      const fallback = [...picked].sort(
        (a, b) => orderValue(a) - orderValue(b)
      );
      return fallback[0] ?? null;
    }
  }

  return null;
}

/**
 * ✅ 스트립(띠배너) 1개 가져오기 (활성 중 1개)
 * - 기존 시그니처 유지
 * - 내부: Firebase → API
 */
export async function getActiveStrip(
  category: LiveCurationCategory
): Promise<LiveStripDoc | null> {
  // 1) 전용 API 시도
  const qs = buildCurationsQuery({ type: "strip", category, isActive: true });
  const list = await fetchCurationsAny<LiveStripDoc>(
    `/api/live/curations?${qs}`
  );

  if (list.length > 0) {
    const active = list.filter((x) => x?.isActive === true);
    const sorted = [...active].sort((a, b) => orderValue(a) - orderValue(b));
    return sorted[0] ?? null;
  }

  // 2) home payload fallback
  const home = await fetchHomePayloadAny();
  if (home) {
    const picked = pickCurationsFromHome<LiveStripDoc>(home, "strip", category);
    if (picked.length > 0) {
      const sorted = [...picked].sort((a, b) => orderValue(a) - orderValue(b));
      return sorted[0] ?? null;
    }
  }

  return null;
}

/**
 * ✅ fallback 함수 (기존 유지)
 * - 전용 API가 없거나 orderBy가 불안정할 때 쓰던 역할이었는데,
 *   지금은 API/홈 파싱이 이미 정렬 방어를 하므로
 *   "getActiveIndexCards를 호출해서" 동일하게 동작하게 한다.
 */
export async function getActiveIndexCardsFallback(
  category: LiveCurationCategory,
  limitCount = 6
): Promise<LiveIndexDoc[]> {
  return await getActiveIndexCards(category, limitCount);
}
