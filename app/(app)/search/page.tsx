import { searchManga, browseByGenre } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";
import { MangaGrid } from "@/components/manga/MangaGrid";
import { SectionHeader } from "@/components/manga/SectionHeader";
import { SearchFilters } from "@/components/manga/SearchFilters";
import { RandomMangaButton } from "@/components/manga/RandomMangaButton";
import type { MangaResult } from "@/lib/consumet/types";

export type SortOption = "relevance" | "title-asc" | "title-desc";

interface Props {
  searchParams: Promise<{ q?: string; genre?: string; sort?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: Props) {
  const { q, genre } = await searchParams;
  if (genre) return { title: `${genre} — Genre` };
  return { title: q ? `"${q}" — Search` : "Search" };
}

function sortResults(results: MangaResult[], sort: SortOption): MangaResult[] {
  if (sort === "title-asc") return [...results].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "title-desc") return [...results].sort((a, b) => b.title.localeCompare(a.title));
  return results;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "", genre = "", sort = "relevance", page: pageStr = "1" } = await searchParams;
  const page = Math.max(1, Number(pageStr));
  const sortOption = (["relevance", "title-asc", "title-desc"].includes(sort) ? sort : "relevance") as SortOption;

  let results: Awaited<ReturnType<typeof searchManga>> | null = null;

  if (genre) {
    try {
      const raw = await browseByGenre(genre, page);
      const sorted = sortResults(
        raw.results.map((m) => ({ ...m, image: proxyImg(m.image) })),
        sortOption
      );
      results = { ...raw, results: sorted };
    } catch {
      results = null;
    }
  } else if (q) {
    try {
      const raw = await searchManga(q, page);
      const sorted = sortResults(
        raw.results.map((m) => ({ ...m, image: proxyImg(m.image) })),
        sortOption
      );
      results = { ...raw, results: sorted };
    } catch {
      results = null;
    }
  }

  const eyebrow = results
    ? `${results.results.length} result${results.results.length !== 1 ? "s" : ""}`
    : genre
    ? "Genre"
    : "Search";

  const title = genre ? genre : q ? `"${q}"` : "Search manga";

  return (
    <div className="tomo-container py-10">
      <SectionHeader eyebrow={eyebrow} title={title} ruleBelow />

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <SearchFilters currentSort={sortOption} currentGenre={genre} currentQ={q} />
        <RandomMangaButton />
      </div>

      <div className="mt-8">
        {!q && !genre && (
          <p className="text-mute-ink">Use the search bar above to find manga.</p>
        )}
        {(q || genre) && !results && (
          <p className="text-mute-ink">Consumet not reachable. Make sure your instance is running.</p>
        )}
        {results?.results.length === 0 && (
          <div className="py-16 text-center">
            <p className="heading-2 font-display mb-2">No results</p>
            <p className="text-mute-ink">Try a different {genre ? "genre" : "title"}.</p>
          </div>
        )}
        {results && results.results.length > 0 && (
          <>
            <MangaGrid manga={results.results} />
            {(results.hasNextPage || page > 1) && (
              <div className="mt-10 flex items-center justify-between">
                {page > 1 ? (
                  <a
                    href={`?${new URLSearchParams({ ...(q && { q }), ...(genre && { genre }), sort, page: String(page - 1) })}`}
                    className="btn-tomo"
                  >
                    ← Previous
                  </a>
                ) : (
                  <span />
                )}
                {results.hasNextPage && (
                  <a
                    href={`?${new URLSearchParams({ ...(q && { q }), ...(genre && { genre }), sort, page: String(page + 1) })}`}
                    className="btn-tomo"
                  >
                    Next →
                  </a>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
