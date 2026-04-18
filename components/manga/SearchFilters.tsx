"use client";

import { useRouter } from "next/navigation";
import type { SortOption } from "@/app/(app)/search/page";

interface Props {
  currentSort: SortOption;
  currentGenre: string;
  currentQ: string;
}

const SORT_LABELS: Record<SortOption, string> = {
  relevance: "Relevance",
  "title-asc": "Title A–Z",
  "title-desc": "Title Z–A",
};

const GENRES = [
  "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror",
  "Mystery", "Romance", "Sci-Fi", "Slice of Life", "Sports",
  "Supernatural", "Thriller", "Isekai", "Mecha", "Shounen",
  "Shoujo", "Seinen", "Josei",
];

export function SearchFilters({ currentSort, currentGenre, currentQ }: Props) {
  const router = useRouter();

  function navigate(updates: Record<string, string>) {
    const params = new URLSearchParams({
      ...(currentQ && { q: currentQ }),
      ...(currentGenre && { genre: currentGenre }),
      sort: currentSort,
      ...updates,
    });
    // Reset to page 1 on filter change
    params.delete("page");
    router.push(`/search?${params}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 mt-6">
      {/* Sort */}
      <div className="flex items-center gap-2">
        <span className="eyebrow">Sort</span>
        <select
          value={currentSort}
          onChange={(e) => navigate({ sort: e.target.value })}
          className="text-sm border border-mute px-2 py-1 bg-paper text-ink focus:outline-none focus:border-ink"
        >
          {(Object.keys(SORT_LABELS) as SortOption[]).map((s) => (
            <option key={s} value={s}>{SORT_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Genre chips */}
      <div className="flex flex-wrap gap-1.5">
        {currentGenre && (
          <button
            onClick={() => navigate({ genre: "" })}
            className="caption border border-ink px-2 py-0.5 bg-ink text-paper"
          >
            {currentGenre} ×
          </button>
        )}
        {!currentGenre && (
          <>
            <span className="eyebrow self-center">Genre</span>
            {GENRES.map((g) => (
              <button
                key={g}
                onClick={() => navigate({ genre: g })}
                className="caption border border-mute-ink px-2 py-0.5 hover:border-ink hover:text-ink transition-colors"
              >
                {g}
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
