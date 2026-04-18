import { getLatestManga } from "@/lib/consumet/client";
import { SectionHeader } from "@/components/manga/SectionHeader";
import { MangaCarousel } from "@/components/manga/MangaCarousel";
import { MangaGrid } from "@/components/manga/MangaGrid";
import Link from "next/link";

export const revalidate = 900;

export default async function HomePage() {
  let latest = { results: [] as Awaited<ReturnType<typeof getLatestManga>>["results"], hasNextPage: false };
  try {
    latest = await getLatestManga(1);
  } catch {
    // Consumet not running — show empty state
  }

  const today = new Date().toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).toUpperCase();

  return (
    <div className="tomo-container py-10 space-y-16">
      {/* Editorial hero */}
      <section>
        <div className="border-t border-ink pt-6">
          <p className="eyebrow mb-3">{today}</p>
          <h1 className="display-xl font-display max-w-2xl">
            This Week&apos;s New Manga Releases
          </h1>
        </div>
        {latest.results.length > 0 ? (
          <div className="mt-8">
            <MangaCarousel items={latest.results.slice(0, 20)} />
          </div>
        ) : (
          <div className="mt-8 py-12 border border-mute flex flex-col items-center justify-center gap-3 text-center">
            <p className="heading-2 font-display">Consumet not connected</p>
            <p className="text-mute-ink text-sm max-w-md">
              Start your Consumet instance at <code className="text-ink">localhost:3000</code> to see manga here.
            </p>
          </div>
        )}
      </section>

      {/* Latest updates */}
      {latest.results.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="Fresh today"
            title="Latest Updates"
            ruleAbove
            action={
              <Link href="/search" className="eyebrow hover:text-ink transition-colors">
                Browse all →
              </Link>
            }
          />
          <div className="mt-6">
            <MangaGrid manga={latest.results} priorityCount={6} />
          </div>
        </section>
      )}
    </div>
  );
}
