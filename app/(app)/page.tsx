import { getTrendingManga, getPopularManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";
import { SectionHeader } from "@/components/manga/SectionHeader";
import { MangaCarousel } from "@/components/manga/MangaCarousel";
import { MangaGrid } from "@/components/manga/MangaGrid";
import type { MangaResult } from "@/lib/consumet/types";
import Link from "next/link";

export const revalidate = 3600;

export default async function HomePage() {
  let trending: MangaResult[] = [];
  let popular: MangaResult[] = [];

  try {
    [trending, popular] = await Promise.all([getTrendingManga(), getPopularManga()]);
    trending = trending.map((m) => ({
      ...m,
      image: proxyImg(m.image),
      href: `/search?q=${encodeURIComponent(m.title)}`,
    }));
    popular = popular.map((m) => ({ ...m, image: proxyImg(m.image) }));
  } catch {
    // Consumet unreachable
  }

  const today = new Date()
    .toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" })
    .toUpperCase();

  return (
    <div className="tomo-container py-10 space-y-16">
      {/* Hero */}
      <section>
        <div className="border-t border-ink pt-6">
          <p className="eyebrow mb-3">{today}</p>
          <h1 className="display-xl font-display max-w-2xl">
            This Week&apos;s New Manga Releases
          </h1>
        </div>
        {trending.length > 0 ? (
          <div className="mt-8">
            <MangaCarousel items={trending} />
          </div>
        ) : (
          <div className="mt-8 py-12 border border-mute flex flex-col items-center justify-center gap-3 text-center">
            <p className="heading-2 font-display">Consumet not connected</p>
            <p className="text-mute-ink text-sm max-w-md">
              Set <code className="text-ink">CONSUMET_API_URL</code> in <code className="text-ink">.env.local</code>.
            </p>
          </div>
        )}
      </section>

      {/* Popular — MangaPill IDs, links directly to /manga/[id] */}
      {popular.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="Most read"
            title="Popular Manga"
            ruleAbove
            action={
              <Link href="/search?q=popular" className="eyebrow hover:text-ink transition-colors">
                Search →
              </Link>
            }
          />
          <div className="mt-6">
            <MangaGrid manga={popular} priorityCount={6} />
          </div>
        </section>
      )}
    </div>
  );
}
