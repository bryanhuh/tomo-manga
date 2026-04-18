import type { SearchResult, MangaResult, ChapterPage } from "./types";
import { cached } from "@/lib/cache";

const BASE = process.env.CONSUMET_API_URL ?? "http://localhost:3000";
const KEY = process.env.CONSUMET_API_KEY;
const PROVIDER = "mangapill";

async function get<T>(path: string, revalidate = 900): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (KEY) headers["x-api-key"] = KEY;
  const res = await fetch(`${BASE}${path}`, {
    headers,
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`Consumet ${res.status}: ${path}`);
  return res.json();
}

export async function searchManga(query: string, page = 1): Promise<SearchResult> {
  return cached(
    () => get<SearchResult>(`/manga/${PROVIDER}/${encodeURIComponent(query)}?page=${page}`, 300),
    `consumet:search:${query}:${page}`,
    300
  );
}

export async function getMangaInfo(id: string): Promise<MangaResult> {
  return cached(
    () => get<MangaResult>(`/manga/${PROVIDER}/info?id=${encodeURIComponent(id)}`, 1800),
    `consumet:info:${id}`,
    1800
  );
}

export async function getChapterPages(chapterId: string): Promise<ChapterPage[]> {
  return cached(
    () => get<ChapterPage[]>(`/manga/${PROVIDER}/read?chapterId=${encodeURIComponent(chapterId)}`, 3600),
    `consumet:chapter:${chapterId}`,
    3600
  );
}

export async function getPopularManga(): Promise<MangaResult[]> {
  return cached(
    async () => {
      const data = await get<SearchResult>(`/manga/${PROVIDER}/popular`, 3600);
      return data.results ?? [];
    },
    "consumet:popular",
    3600
  );
}

export async function browseByGenre(genre: string, page = 1): Promise<SearchResult> {
  return cached(
    () =>
      get<SearchResult>(
        `/manga/${PROVIDER}?genres=${encodeURIComponent(genre)}&page=${page}`,
        600
      ),
    `consumet:genre:${genre}:${page}`,
    600
  );
}

interface AniListMangaResult {
  id: string;
  title: { english?: string; romaji?: string };
  image: string;
  description?: string;
  genres?: string[];
  status?: string;
}

export async function getSeasonalManga(): Promise<MangaResult[]> {
  return cached(
    async () => {
      const data = await get<{ results: AniListMangaResult[] }>(
        "/meta/anilist-manga/seasonal?perPage=20",
        3600
      );
      return data.results.map((m) => ({
        id: `__anilist__${m.id}`,
        title: m.title.english ?? m.title.romaji ?? "Unknown",
        image: m.image,
        description: m.description,
        genres: m.genres,
        status: m.status,
      }));
    },
    "consumet:seasonal",
    3600
  );
}

export async function getTrendingManga(): Promise<MangaResult[]> {
  return cached(
    async () => {
      const data = await get<{ results: AniListMangaResult[] }>(
        "/meta/anilist-manga/trending?perPage=20",
        3600
      );
      return data.results.map((m) => ({
        id: `__anilist__${m.id}`,
        title: m.title.english ?? m.title.romaji ?? "Unknown",
        image: m.image,
        description: m.description,
        genres: m.genres,
        status: m.status,
      }));
    },
    "consumet:trending",
    3600
  );
}
