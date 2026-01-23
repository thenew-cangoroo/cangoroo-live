import { liveApiFetch } from "./liveApiClient";

/** -----------------------
 * ✅ 최소 타입들 (우선 category page 에러 해결 목적)
 * - 나중에 더 엄격하게 다듬어도 됨
 * ---------------------- */
export type LiveEvent = {
  id: string;
  title?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  thumbUrl?: string;
  category?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  featuredRank?: number;
  [key: string]: any;
};

export type LiveCategoryResponse = {
  ok: boolean;
  source: "redis-cache" | "firestore";
  category: string;
  events: LiveEvent[];
};

export type LiveEventDetailResponse =
  | {
      ok: boolean;
      source: "redis-cache" | "firestore";
      found: true;
      event: LiveEvent;
      details: Record<string, any>;
    }
  | { found: false };

export type LiveMagazineItem = {
  id: string;
  type?: string;
  category?: string;
  title?: string;
  order?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  featuredRank?: number;
  [key: string]: any;
};

export type LiveMagazineListResponse = {
  ok: boolean;
  source: "redis-cache" | "firestore";
  items: LiveMagazineItem[];
};

export type LiveMagazineDetailResponse =
  | {
      ok: boolean;
      source: "redis-cache" | "firestore";
      found: true;
      mag: LiveMagazineItem;
      details: Record<string, any>;
      others: LiveMagazineItem[];
    }
  | { found: false };

export type LiveHomePayload = {
  ok: boolean;
  source: "redis-cache" | "firestore";
  banners: any[];
  sections: {
    inbound: LiveEvent[];
    concerts: LiveEvent[];
    musicals: LiveEvent[];
    etcEvents: LiveEvent[];
  };
  curations: {
    inboundMagazine: any;
    concertIndexCards: any[];
    musicalStrip: any;
  };
};

// ✅ 캐싱 정책 통일: 프론트는 항상 최신 (Next 캐시 OFF)
// 캐싱은 백엔드 Redis가 담당한다.
const NO_STORE = { cache: "no-store" as const };

export async function getLiveHomePayload() {
  return liveApiFetch<LiveHomePayload>("/api/live/home", NO_STORE);
}

export async function getLiveCategoryEvents(category: string, limit = 200) {
  return liveApiFetch<LiveCategoryResponse>(
    `/api/live/category/${encodeURIComponent(category)}?limit=${limit}`,
    NO_STORE
  );
}

export async function getLiveEventDetail(id: string) {
  try {
    return await liveApiFetch<LiveEventDetailResponse>(
      `/api/live/event/${encodeURIComponent(id)}`,
      NO_STORE
    );
  } catch (e: any) {
    if (e?.status === 404) return { found: false } as const;
    throw e;
  }
}

export async function getLiveMagazineList() {
  return liveApiFetch<LiveMagazineListResponse>("/api/live/magazine", NO_STORE);
}

export async function getLiveMagazineDetail(id: string) {
  try {
    return await liveApiFetch<LiveMagazineDetailResponse>(
      `/api/live/magazine/${encodeURIComponent(id)}`,
      NO_STORE
    );
  } catch (e: any) {
    if (e?.status === 404) return { found: false } as const;
    throw e;
  }
}
