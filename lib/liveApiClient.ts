// lib/liveApiClient.ts
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://52.64.1.77:4000";

type NextFetchOptions = {
  next?: { revalidate?: number; tags?: string[] };
  cache?: RequestCache;
};

export async function liveApiFetch<T>(
  path: string,
  options: NextFetchOptions = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options as any).headers,
    },
  });

  // ❗️404 같은 걸 호출부에서 분기하고 싶으면 "에러에 status를 붙여서" 던져야 함
  if (!res.ok) {
    const err: any = new Error(`API Error ${res.status}: ${url}`);
    err.status = res.status;
    err.url = url;
    throw err;
  }

  return (await res.json()) as T;
}
