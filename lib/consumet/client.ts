import type { SearchResult, MangaResult, ChapterPage } from "./types";
import { cached } from "@/lib/cache";

const BASE = process.env.CONSUMET_API_URL ?? "http://localhost:3000";
const KEY = process.env.CONSUMET_API_KEY;

async function get<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (KEY) headers["x-api-key"] = KEY;
  const res = await fetch(`${BASE}${path}`, { headers, next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Consumet ${res.status}: ${path}`);
  return res.json();
}

export async function searchManga(query: string, page = 1): Promise<SearchResult> {
  return cached(
    () => get<SearchResult>(`/manga/weebcentral/${encodeURIComponent(query)}?page=${page}`),
    `consumet:search:${query}:${page}`,
    300
  );
}

export async function getMangaInfo(id: string): Promise<MangaResult> {
  return cached(
    () => get<MangaResult>(`/manga/weebcentral/info?id=${encodeURIComponent(id)}`),
    `consumet:info:${id}`,
    1800
  );
}

export async function getChapterPages(chapterId: string): Promise<ChapterPage[]> {
  return cached(
    () => get<ChapterPage[]>(`/manga/weebcentral/read?chapterId=${encodeURIComponent(chapterId)}`),
    `consumet:chapter:${chapterId}`,
    3600
  );
}

export async function getLatestManga(page = 1): Promise<SearchResult> {
  return cached(
    () => get<SearchResult>(`/manga/weebcentral/latest-updates?page=${page}`),
    `consumet:latest:${page}`,
    900
  );
}
