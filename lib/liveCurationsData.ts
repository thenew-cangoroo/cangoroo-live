// src/lib/liveCurationsData.ts
import { db } from "@/lib/firebaseAdmin";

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

/**
 * ✅ 인덱스 카드 6개 가져오기 (문서 1개 = 카드 1개)
 */
export async function getActiveIndexCards(
  category: LiveCurationCategory,
  limitCount = 6
): Promise<LiveIndexDoc[]> {
  const snap = await db
    .collection("live_curations")
    .where("type", "==", "index")
    .where("category", "==", category)
    .where("isActive", "==", true)
    .orderBy("order", "asc")
    .limit(limitCount)
    .get();

  // order 필드가 아예 없는 문서가 섞이면 orderBy에서 에러가 날 수 있음.
  // 그 경우를 대비해서, "order"를 모든 문서에 넣는 걸 권장!
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as any),
  })) as LiveIndexDoc[];
}

/**
 * ✅ 매거진 배너 1개 가져오기 (활성 중 1개)
 */
export async function getActiveMagazine(
  category: LiveCurationCategory
): Promise<LiveMagazineDoc | null> {
  // 1️⃣ featured 매거진 우선
  const featuredSnap = await db
    .collection("live_curations")
    .where("type", "==", "magazine")
    .where("category", "==", category)
    .where("isActive", "==", true)
    .where("isFeatured", "==", true)
    .orderBy("featuredRank", "asc")
    .limit(1)
    .get();

  if (!featuredSnap.empty) {
    const d = featuredSnap.docs[0];
    return { id: d.id, ...(d.data() as any) } as LiveMagazineDoc;
  }

  // 2️⃣ fallback: 그냥 활성 매거진 중 order 1위
  const fallbackSnap = await db
    .collection("live_curations")
    .where("type", "==", "magazine")
    .where("category", "==", category)
    .where("isActive", "==", true)
    .orderBy("order", "asc")
    .limit(1)
    .get();

  if (fallbackSnap.empty) return null;
  const d = fallbackSnap.docs[0];
  return { id: d.id, ...(d.data() as any) } as LiveMagazineDoc;
}

/**
 * ✅ 스트립(띠배너) 1개 가져오기 (활성 중 1개)
 */
export async function getActiveStrip(
  category: LiveCurationCategory
): Promise<LiveStripDoc | null> {
  const snap = await db
    .collection("live_curations")
    .where("type", "==", "strip")
    .where("category", "==", category)
    .where("isActive", "==", true)
    .orderBy("order", "asc")
    .limit(1)
    .get();

  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as any) } as LiveStripDoc;
}

/**
 * ⚠️ 만약 Firestore에서 "복합 인덱스"나 "orderBy 오류"가 귀찮으면,
 * 아래처럼 orderBy 없이 가져와서 코드에서 정렬하는 fallback도 가능.
 * (규모가 작을 때만 추천)
 */
export async function getActiveIndexCardsFallback(
  category: LiveCurationCategory,
  limitCount = 6
): Promise<LiveIndexDoc[]> {
  const snap = await db
    .collection("live_curations")
    .where("type", "==", "index")
    .where("category", "==", category)
    .where("isActive", "==", true)
    .get();

  const items = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as any),
  })) as LiveIndexDoc[];
  return items
    .sort((a, b) => orderValue(a) - orderValue(b))
    .slice(0, limitCount);
}
