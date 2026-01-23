// lib/liveData.ts
import { liveApiFetch } from "./liveApiClient";

export type LiveBanner = {
  id: string;
  order?: number;
  isActive?: boolean;

  title?: string;
  subtitle?: string;

  panelTheme?: string;

  ctaText?: string;
  ctaHref?: string;

  dateRange?: string;
  venue?: string;

  imageUrl?: string;
};

type LiveHomePayload = {
  ok: boolean;
  source?: string;
  banners?: LiveBanner[];
};

export async function getLiveBanners(): Promise<LiveBanner[]> {
  const data = await liveApiFetch<LiveHomePayload>("/api/live/home", {
    // 지금은 캐싱 정책 통일 전이라 일단 빼도 됨
    // next: { revalidate: 60 },
  });

  if (!data?.ok) return [];
  return Array.isArray(data.banners) ? data.banners : [];
}
