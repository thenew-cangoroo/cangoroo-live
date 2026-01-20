// lib/date.ts
export type LiveEventStatus = "upcoming" | "ongoing" | "ended";

/**
 * 문자열 정규화: null/undefined 방어 + trim
 */
export const normalizeStr = (v?: string | null) => (v ?? "").trim();

/**
 * "YYYY.MM.DD" 형태인지 체크
 */
export const isFullDotDate = (v: string) => /^\d{4}\.\d{2}\.\d{2}$/.test(v);

/**
 * "MM.DD" 형태인지 체크
 */
export const isMonthDayDot = (v: string) => /^\d{2}\.\d{2}$/.test(v);

/**
 * KST 기준 "YYYY.MM.DD" today 생성
 */
export const getTodayDotKST = () => {
  const now = new Date();
  // KST(+9)로 보정
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
};

/**
 * "YYYY.MM.DD" → {y,m,d} 숫자
 * (주의) 이 함수는 full dot date가 확실할 때만 호출해야 함.
 */
export const parseDotDate = (v: string) => {
  if (!isFullDotDate(v)) throw new Error(`Invalid dot date: ${v}`);
  const [yy, mm, dd] = v.split(".");
  return { y: Number(yy), m: Number(mm), d: Number(dd) };
};

/**
 * "YYYY.MM.DD" 문자열 비교용 key (정렬/비교)
 * 2026.02.28 -> 20260228
 */
export const toDateKey = (v: string) => {
  const { y, m, d } = parseDotDate(v);
  return y * 10000 + m * 100 + d;
};

/**
 * endDate 정규화 규칙 (네가 말한 3개 규칙 그대로 + 방어코드)
 * 1) endDate가 빈 값이면 null
 * 2) endDate가 "YYYY.MM.DD"면 그대로
 * 3) endDate가 "MM.DD"면 startDate의 연도 붙여서 "YYYY.MM.DD"
 *    + 만약 (MM.DD)가 start의 (MM.DD)보다 작으면 "다음 해"로 처리 (연말跨年 대비)
 *
 * ⚠️ 데이터가 사람 손으로 들어오니까,
 * 포맷이 예상과 다르거나 startDate가 이상하면 throw 하지 않고 null 반환(페이지 보호).
 */
export const normalizeEndDate = (
  startDate: string,
  endDate?: string | null
) => {
  const start = normalizeStr(startDate);
  const raw = normalizeStr(endDate);

  if (!raw) return null;

  // endDate가 full date면 그대로 (trim된 값)
  if (isFullDotDate(raw)) return raw;

  // endDate가 "MM.DD"면 startDate의 연도 붙이기
  if (isMonthDayDot(raw)) {
    if (!isFullDotDate(start)) {
      console.warn(
        `[normalizeEndDate] startDate must be YYYY.MM.DD, got: "${startDate}"`
      );
      return null;
    }

    const { y: startY, m: startM, d: startD } = parseDotDate(start);
    const [mm, dd] = raw.split(".");
    const endM = Number(mm);
    const endD = Number(dd);

    // 기본: 같은 해
    let endY = startY;

    // 연말跨年 방어: end(MD)가 start(MD)보다 "작으면" 다음 해로 간주
    const startMD = startM * 100 + startD;
    const endMD = endM * 100 + endD;
    if (endMD < startMD) endY = startY + 1;

    const M = String(endM).padStart(2, "0");
    const D = String(endD).padStart(2, "0");
    return `${endY}.${M}.${D}`;
  }

  // 예상 못한 포맷: 죽이지 말고 null
  console.warn(
    `[normalizeEndDate] Invalid endDate format: "${endDate}" -> "${raw}" (expected "" | YYYY.MM.DD | MM.DD)`
  );
  return null;
};

/**
 * 진행 상태 판정
 * - upcoming: start > today
 * - ongoing: start <= today && (end is null || today <= end)
 * - ended:   end exists && end < today
 *
 * ⚠️ startDate가 공백/오타면 throw 대신 안전하게 upcoming 처리 (페이지 보호)
 */
export const getLiveEventStatus = (
  startDate: string,
  endDate?: string | null,
  todayDot?: string
): LiveEventStatus => {
  const today = normalizeStr(todayDot) || getTodayDotKST();
  const start = normalizeStr(startDate);

  // today는 내부 생성값이라 보통 안전하지만, 혹시 몰라 방어
  if (!isFullDotDate(today)) {
    console.warn(
      `[getLiveEventStatus] Invalid todayDot: "${todayDot}" -> "${today}", fallback to upcoming`
    );
    return "upcoming";
  }

  // startDate가 비었거나 포맷이 이상하면 페이지 죽이지 말고 upcoming 처리
  if (!start || !isFullDotDate(start)) {
    console.warn(
      `[getLiveEventStatus] Invalid startDate format: "${startDate}" -> "${start}" (expected YYYY.MM.DD)`
    );
    return "upcoming";
  }

  const startKey = toDateKey(start);
  const todayKey = toDateKey(today);

  if (startKey > todayKey) return "upcoming";

  const normalizedEnd = normalizeEndDate(start, endDate);
  if (!normalizedEnd) return "ongoing";

  // normalizeEndDate가 full date만 반환하도록 되어있지만 혹시 몰라 방어
  if (!isFullDotDate(normalizedEnd)) {
    console.warn(
      `[getLiveEventStatus] normalizedEnd invalid: "${normalizedEnd}", treat as ongoing`
    );
    return "ongoing";
  }

  const endKey = toDateKey(normalizedEnd);
  if (endKey < todayKey) return "ended";
  return "ongoing";
};
