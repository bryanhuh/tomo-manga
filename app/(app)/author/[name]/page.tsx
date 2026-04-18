import { searchManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";
import { MangaGrid } from "@/components/manga/MangaGrid";
import { SectionHeader } from "@/components/manga/SectionHeader";

interface Props {
  params: Promise<{ name: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  return { title: `${decodeURIComponent(name)} — Author` };
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { name } = await params;
  const { page: pageStr = "1" } = await searchParams;
  const author = decodeURIComponent(name);
  const page = Math.max(1, Number(pageStr));

  let results: Awaited<ReturnType<typeof searchManga>> | null = null;
  try {
    const raw = await searchManga(author, page);
    results = {
      ...raw,
      results: raw.results.map((m) => ({ ...m, image: proxyImg(m.image) })),
    };
  } catch {
    results = null;
  }

  return (
    <div className="tomo-container py-10">
      <SectionHeader
        eyebrow="Author"
        title={author}
        ruleBelow
      />
      <div className="mt-8">
        {!results && (
          <p className="text-mute-ink">Consumet not reachable. Make sure your instance is running.</p>
        )}
        {results?.results.length === 0 && (
          <div className="py-16 text-center">
            <p className="heading-2 font-display mb-2">No results</p>
            <p className="text-mute-ink">No manga found for this author.</p>
          </div>
        )}
        {results && results.results.length > 0 && (
          <MangaGrid manga={results.results} />
        )}
      </div>
    </div>
  );
}
