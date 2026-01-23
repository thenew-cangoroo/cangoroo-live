// lib/liveHomeApi.ts
import type { LiveBanner } from "./liveData";
import type { LiveEvent } from "./liveEventsData";
import type {
  LiveIndexDoc,
  LiveMagazineDoc,
  LiveStripDoc,
} from "./liveCurationsData";
import { liveApiFetch } from "./liveApiClient";

export type LiveHomePayload = {
  banners: LiveBanner[];
  sections: {
    inbound: LiveEvent[];
    concerts: LiveEvent[];
    musicals: LiveEvent[];
    etcEvents: LiveEvent[];
  };
  curations: {
    inboundMagazine: LiveMagazineDoc | null;
    concertIndexCards: LiveIndexDoc[];
    musicalStrip: LiveStripDoc | null;
  };
};

// 백엔드 /api/live/home 원본 응답은 ok/source 같은 필드가 있음.
// 우리는 기존 기능 유지 목적이라, "필수 필드만" 타입으로 잡고
// 나머지는 필요하면 확장하면 됨.
type LiveHomeApiResponse = {
  ok: boolean;
  source?: string;
  banners?: LiveBanner[];
  sections?: Partial<LiveHomePayload["sections"]>;
  curations?: Partial<LiveHomePayload["curations"]>;
};

export async function getLiveHomePayload(): Promise<LiveHomePayload> {
  // ✅ Base URL은 liveApiClient.ts 단 한 곳에서만 결정됨
  // ✅ 캐싱 정책은 기존 그대로: 프론트는 no-store (Redis가 최신 담당)
  const data = await liveApiFetch<LiveHomeApiResponse>("/api/live/home", {
    cache: "no-store",
  });

  // ✅ 기존 기능 유지: ok 체크
  if (!data?.ok) {
    throw new Error(`API responded not ok: ${JSON.stringify(data)}`);
  }

  // ✅ 기존 기능 유지: fallback 기본값
  return {
    banners: data.banners ?? [],
    sections: {
      inbound: data.sections?.inbound ?? [],
      concerts: data.sections?.concerts ?? [],
      musicals: data.sections?.musicals ?? [],
      etcEvents: data.sections?.etcEvents ?? [],
    },
    curations: {
      inboundMagazine: data.curations?.inboundMagazine ?? null,
      concertIndexCards: data.curations?.concertIndexCards ?? [],
      musicalStrip: data.curations?.musicalStrip ?? null,
    },
  };
}
