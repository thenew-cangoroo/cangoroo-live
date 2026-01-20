// scripts/seedLiveEventFields.ts
import { db } from "../lib/firebaseAdmin";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const COLLECTION = "live_events";

/**
 * ✅ 필드 키만 생성 (값은 공란)
 * 네가 Firestore 콘솔에서 직접 채울 예정
 */
const EMPTY_EVENT_FIELDS = {
  category: "", // concert | musical | etc
  title: "",
  location: "",
  startDate: "", // 예: 2026.02.01
  endDate: "",
  thumbUrl: "",
  isActive: true, // 기본값만 true
  isFeatured: false,
  featuredRank: 999,
};

const docs: string[] = [
  // concert (03 ~ 08)
  "concert_03",
  "concert_04",
  "concert_05",
  "concert_06",
  "concert_07",
  "concert_08",

  // musical (01 ~ 08)
  "musical_01",
  "musical_02",
  "musical_03",
  "musical_04",
  "musical_05",
  "musical_06",
  "musical_07",
  "musical_08",

  // etc (01 ~ 08)
  "etc_01",
  "etc_02",
  "etc_03",
  "etc_04",
  "etc_05",
  "etc_06",
  "etc_07",
  "etc_08",
];

async function main() {
  const batch = db.batch();

  docs.forEach((id) => {
    const ref = db.collection(COLLECTION).doc(id);

    // merge:true → 이미 있으면 유지, 없으면 생성
    batch.set(ref, EMPTY_EVENT_FIELDS, { merge: true });
  });

  await batch.commit();
  console.log(`✅ ${docs.length} documents created with empty fields`);
}

main().catch((err) => {
  console.error("❌ Seed failed", err);
  process.exit(1);
});
