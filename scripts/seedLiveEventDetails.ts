// scripts/seedLiveEventDetails.ts
import { db } from "../lib/firebaseAdmin";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const COLLECTION = "live_events";

// details/main 기본 템플릿 (네가 콘솔에서 나중에 채우는 용도)
const EMPTY_DETAILS = {
  priceText: "",
  officialUrl: "",
  ticketInfo: [] as string[],
  highlightImages: [] as string[],
  detailImages: [] as string[],
  // 필요하면 나중에:
  // updatedAt: admin.firestore.FieldValue.serverTimestamp(),
};

async function main() {
  console.log("▶ seedLiveEventDetails start");

  let created = 0;
  let skipped = 0;

  const baseQuery = db.collection(COLLECTION).orderBy("__name__");
  const pageSize = 300;

  let lastDoc: FirebaseFirestore.QueryDocumentSnapshot | null = null;

  while (true) {
    let q = baseQuery.limit(pageSize);
    if (lastDoc) q = q.startAfter(lastDoc);

    const snap = await q.get();
    if (snap.empty) break;

    // 서브컬렉션 write도 batch 가능
    let batch = db.batch();
    let ops = 0;

    for (const doc of snap.docs) {
      const detailsRef = doc.ref.collection("details").doc("main");
      const detailsSnap = await detailsRef.get();

      if (detailsSnap.exists) {
        skipped++;
        continue;
      }

      batch.set(detailsRef, EMPTY_DETAILS, { merge: true });
      created++;
      ops++;

      // batch 최대 500 제한 대비
      if (ops >= 450) {
        await batch.commit();
        batch = db.batch();
        ops = 0;
      }
    }

    if (ops > 0) {
      await batch.commit();
    }

    lastDoc = snap.docs[snap.docs.length - 1];
    console.log(`...progress: created=${created}, skipped=${skipped}`);
  }

  console.log("✅ done:", { created, skipped });
}

main().catch((e) => {
  console.error("❌ seedLiveEventDetails failed:", e);
  process.exit(1);
});
