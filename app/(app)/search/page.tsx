import { searchManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";
import { MangaGrid, MangaGridSkeleton } from "@/components/manga/MangaGrid";
import { SectionHeader } from "@/components/manga/SectionHeader";

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export async function generateMetadata({ searchParams }: Props) {
  const { q } = await searchParams;
  return { title: q ? `"${q}" — Search` : "Search" };
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "", page: pageStr = "1" } = await searchParams;
  const page = Math.max(1, Number(pageStr));

  let results: Awaited<ReturnType<typeof searchManga>> | null = null;
  if (q) {
    try {
      const raw = await searchManga(q, page);
      results = {
        ...raw,
        results: raw.results.map((m) => ({ ...m, image: proxyImg(m.image) })),
      };
    } catch {
      results = null;
    }
  }

  return (
    <div className="tomo-container py-10">
      <SectionHeader
        eyebrow={results ? `${results.results.length} results` : "Search"}
        title={q ? `"${q}"` : "Search manga"}
        ruleBelow
      />
      <div className="mt-8">
        {!q && (
          <p className="text-mute-ink">Use the search bar above to find manga.</p>
        )}
        {q && !results && (
          <p className="text-mute-ink">Consumet not reachable. Make sure your instance is running.</p>
        )}
        {results?.results.length === 0 && (
          <div className="py-16 text-center">
            <p className="heading-2 font-display mb-2">No results</p>
            <p className="text-mute-ink">Try a different title.</p>
          </div>
        )}
        {results && results.results.length > 0 && (
          <MangaGrid manga={results.results} />
        )}
      </div>
    </div>
  );
}
