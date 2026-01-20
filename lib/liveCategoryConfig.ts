// lib/liveCategoryConfig.ts
import type { LiveEventCategory } from "./liveEventsData";

export type LandingCategoryKey = "musical" | "concert" | "inbound" | "etc";

export const LIVE_CATEGORY_CONFIG: Record<
  LandingCategoryKey,
  {
    key: LandingCategoryKey;
    title: string;
    description: string;
    dbCategory: LiveEventCategory; // Firestore category 값
  }
> = {
  musical: {
    key: "musical",
    title: "뮤지컬",
    description: "지금 예매/오픈 소식 & 화제의 공연",
    dbCategory: "musical",
  },
  concert: {
    key: "concert",
    title: "콘서트",
    description: "놓치면 아쉬운 라이브 라인업",
    dbCategory: "concert",
  },
  inbound: {
    key: "inbound",
    title: "내한",
    description: "해외 아티스트 내한 일정",
    dbCategory: "inbound",
  },
  etc: {
    key: "etc",
    title: "기타(클래식/연극)",
    description: "클래식 · 연극 · 오페라 등",
    dbCategory: "etc",
  },
};

export const isLandingCategoryKey = (v: string): v is LandingCategoryKey =>
  v === "musical" || v === "concert" || v === "inbound" || v === "etc";
