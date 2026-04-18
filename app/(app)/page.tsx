import { getTrendingManga, getPopularManga, getSeasonalManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";
import { SectionHeader } from "@/components/manga/SectionHeader";
import { MangaCarousel } from "@/components/manga/MangaCarousel";
import { MangaGrid } from "@/components/manga/MangaGrid";
import type { MangaResult } from "@/lib/consumet/types";
import { auth } from "@/lib/auth";
import { db, readingHistory } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";

export const revalidate = 3600;

export default async function HomePage() {
  let trending: MangaResult[] = [];
  let popular: MangaResult[] = [];
  let seasonal: MangaResult[] = [];

  try {
    [trending, popular, seasonal] = await Promise.all([
      getTrendingManga(),
      getPopularManga(),
      getSeasonalManga().catch(() => [] as MangaResult[]),
    ]);
    trending = trending.map((m) => ({
      ...m,
      image: proxyImg(m.image),
      href: `/search?q=${encodeURIComponent(m.title)}`,
    }));
    popular = popular.map((m) => ({ ...m, image: proxyImg(m.image) }));
    seasonal = seasonal.map((m) => ({
      ...m,
      image: proxyImg(m.image),
      href: `/search?q=${encodeURIComponent(m.title)}`,
    }));
  } catch {
    // Consumet unreachable
  }

  // "Continue reading" rail — latest chapter per manga for authenticated user
  let continueItems: MangaResult[] = [];
  try {
    const session = await auth();
    if (session?.user?.id) {
      const rows = await db
        .select()
        .from(readingHistory)
        .where(eq(readingHistory.userId, session.user.id))
        .orderBy(desc(readingHistory.lastReadAt))
        .limit(50);

      const seen = new Set<string>();
      continueItems = rows
        .filter((r) => {
          if (seen.has(r.mangaId)) return false;
          seen.add(r.mangaId);
          return true;
        })
        .slice(0, 15)
        .map((r) => ({
          id: r.mangaId,
          title: r.mangaTitle,
          image: proxyImg(r.coverUrl ?? ""),
          href: `/read/${encodeURIComponent(r.mangaId)}/${encodeURIComponent(r.chapterId)}`,
        }));
    }
  } catch {
    // DB not connected
  }

  const today = new Date()
    .toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" })
    .toUpperCase();

  return (
    <div className="tomo-container py-10 space-y-16">
      {/* Continue reading */}
      {continueItems.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="Pick up where you left off"
            title="Continue Reading"
            ruleAbove
            action={
              <Link href="/history" className="eyebrow hover:text-ink transition-colors">
                All history →
              </Link>
            }
          />
          <div className="mt-6">
            <MangaCarousel items={continueItems} />
          </div>
        </section>
      )}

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

      {/* Seasonal */}
      {seasonal.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="This season"
            title="Seasonal Manga"
            ruleAbove
          />
          <div className="mt-6">
            <MangaCarousel items={seasonal} />
          </div>
        </section>
      )}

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
