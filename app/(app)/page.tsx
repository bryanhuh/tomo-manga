import { getTrendingManga, getPopularManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";
import type { MangaResult } from "@/lib/consumet/types";
import { auth } from "@/lib/auth";
import { db, readingHistory } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { HotUpdatesGrid } from "@/components/manga/HotUpdatesGrid";
import { LatestUpdatesList } from "@/components/manga/LatestUpdatesList";
import { ChartsSidebar } from "@/components/manga/ChartsSidebar";
import type { SidebarItem } from "@/components/manga/ChartsSidebar";

export const revalidate = 3600;

export default async function HomePage() {
  let trending: MangaResult[] = [];
  let popular: MangaResult[] = [];

  try {
    [trending, popular] = await Promise.all([
      getTrendingManga(),
      getPopularManga(),
    ]);
    trending = trending.map((m) => ({
      ...m,
      image: proxyImg(m.image),
      href: `/search?q=${encodeURIComponent(m.title)}`,
    }));
    popular = popular.map((m) => ({ ...m, image: proxyImg(m.image) }));
  } catch {
    // Consumet unreachable
  }

  let historyItems: SidebarItem[] = [];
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
      historyItems = rows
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
          chapterNumber: r.chapterNumber ?? undefined,
        }));
    }
  } catch {
    // DB not connected
  }

  const today = new Date()
    .toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" })
    .toUpperCase();

  const showHistory = historyItems.length > 0;
  const sidebarItems: SidebarItem[] = showHistory
    ? historyItems
    : popular.slice(0, 15).map((m) => ({
        id: m.id,
        title: m.title,
        image: m.image,
        href: m.href ?? `/manga/${encodeURIComponent(m.id)}`,
      }));

  return (
    <div className="tomo-container py-6 space-y-8">

      {/* ── HOT UPDATES HERO ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block text-[10px] font-bold uppercase tracking-widest text-accent px-2 py-1 rounded-[3px]"
              style={{ background: "rgba(230,57,70,0.12)" }}
            >
              Hot
            </span>
            <h1 className="text-[13px] font-bold uppercase tracking-[0.1em] text-ink">
              Hot Updates
            </h1>
          </div>
          <span className="eyebrow">{today}</span>
        </div>

        {trending.length > 0 ? (
          <HotUpdatesGrid items={trending} />
        ) : (
          <div className="h-40 flex items-center justify-center bg-mute rounded-[6px] border border-mute">
            <p className="text-mute-ink text-sm">
              Set <code className="text-ink">CONSUMET_API_URL</code> in{" "}
              <code className="text-ink">.env.local</code>
            </p>
          </div>
        )}
      </section>

      <div className="border-t border-mute" />

      {/* ── TWO-COLUMN SPLIT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_272px] gap-6 items-start">

        {/* LEFT: Latest Updates list */}
        <section>
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-mute">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-ink">
              Latest Updates
            </h2>
            <Link
              href="/search?q=popular"
              className="eyebrow hover:text-ink transition-colors"
            >
              Browse all →
            </Link>
          </div>

          {popular.length > 0 ? (
            <LatestUpdatesList items={popular} />
          ) : (
            <p className="text-mute-ink text-sm py-8 text-center">No data available.</p>
          )}
        </section>

        {/* RIGHT: History or Top Charts sidebar */}
        <aside className="lg:sticky lg:top-4">
          <div className="bg-mute rounded-[6px] border border-mute p-4">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-paper">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-ink">
                {showHistory ? "Reading History" : "Top Charts"}
              </h2>
              {showHistory && (
                <Link
                  href="/history"
                  className="eyebrow hover:text-ink transition-colors"
                >
                  All →
                </Link>
              )}
            </div>
            <ChartsSidebar items={sidebarItems} />
          </div>
        </aside>
      </div>
    </div>
  );
}
