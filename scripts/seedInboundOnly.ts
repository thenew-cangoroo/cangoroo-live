// scripts/seedInboundOnly.ts
import { db } from "../lib/firebaseAdmin";

const COLLECTION = "live_events";

// ✅ inbound는 category를 inbound로 박아두는게 관리 편함
const EMPTY_INBOUND_FIELDS = {
  category: "inbound", // ✅ 고정
  title: "",
  location: "",
  startDate: "", // 예: 2026.03.14
  endDate: "",
  thumbUrl: "",
  isActive: true,
};

const docs: string[] = [
  "inbound_01",
  "inbound_02",
  "inbound_03",
  "inbound_04",
  "inbound_05",
  "inbound_06",
  "inbound_07",
  "inbound_08",
];

async function main() {
  let created = 0;
  let skipped = 0;

  for (const id of docs) {
    const ref = db.collection(COLLECTION).doc(id);
    const snap = await ref.get();

    if (snap.exists) {
      skipped++;
      console.log(`⏭️ skip (already exists): ${id}`);
      continue;
    }

    // ✅ 없을 때만 생성 (기존 문서 절대 안 건드림)
    await ref.create(EMPTY_INBOUND_FIELDS);
    created++;
    console.log(`✅ created: ${id}`);
  }

  console.log(
    `\n🎉 Done. created=${created}, skipped=${skipped}, total=${docs.length}`
  );
}

main().catch((err) => {
  console.error("❌ Seed failed", err);
  process.exit(1);
});
