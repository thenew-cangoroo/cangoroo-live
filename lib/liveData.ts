import { db } from "./firebaseAdmin";

export type LiveBanner = {
  id: string;
  title: string;
  subtitle?: string;
  dateRange?: string; // ✅ 추가: 일정
  venue?: string; // ✅ 추가: 장소
  imageUrl?: string;
  panelTheme?: string;
  ctaText?: string;
  ctaHref?: string;
  order?: number;
  isActive?: boolean;
};

export async function getLiveBanners(): Promise<LiveBanner[]> {
  const snap = await db
    .collection("live_banners")
    .where("isActive", "==", true)
    .orderBy("order", "asc")
    .get();

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<LiveBanner, "id">),
  }));
}
