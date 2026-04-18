import { auth } from "@/lib/auth";
import { db, readingHistory } from "@/lib/db";
import { eq, desc, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/manga/SectionHeader";
import { proxyImg } from "@/lib/image-proxy";

export const metadata = { title: "Stats" };

function computeStreak(dayStrings: string[]): number {
  if (!dayStrings.length) return 0;
  const sorted = Array.from(new Set(dayStrings)).sort((a, b) => b.localeCompare(a));
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;
  let streak = 1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = new Date(sorted[i]).getTime();
    const b = new Date(sorted[i + 1]).getTime();
    if (Math.round((a - b) / 86_400_000) === 1) streak++;
    else break;
  }
  return streak;
}

export default async function StatsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [totals] = await db
    .select({
      series: sql<number>`count(distinct ${readingHistory.mangaId})::int`,
      chapters: sql<number>`count(*)::int`,
      daysActive: sql<number>`count(distinct date(${readingHistory.lastReadAt}))::int`,
    })
    .from(readingHistory)
    .where(eq(readingHistory.userId, userId));

  const datesResult = await db
    .selectDistinct({ day: sql<string>`date(${readingHistory.lastReadAt})::text` })
    .from(readingHistory)
    .where(eq(readingHistory.userId, userId));

  const streak = computeStreak(datesResult.map((r) => r.day));

  const topSeries = await db
    .select({
      mangaId: readingHistory.mangaId,
      mangaTitle: readingHistory.mangaTitle,
      coverUrl: readingHistory.coverUrl,
      chapters: sql<number>`count(*)::int`,
    })
    .from(readingHistory)
    .where(eq(readingHistory.userId, userId))
    .groupBy(readingHistory.mangaId, readingHistory.mangaTitle, readingHistory.coverUrl)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  const stats = [
    { label: "Series read", value: totals?.series ?? 0 },
    { label: "Chapters read", value: totals?.chapters ?? 0 },
    { label: "Days active", value: totals?.daysActive ?? 0 },
    { label: "Current streak", value: streak, suffix: streak === 1 ? "day" : "days" },
  ];

  return (
    <div className="tomo-container py-10">
      <SectionHeader eyebrow="Your reading" title="Stats" ruleBelow />

      {(totals?.chapters ?? 0) === 0 ? (
        <div className="py-20 text-center">
          <p className="heading-2 font-display mb-2">No reading history yet</p>
          <p className="text-mute-ink mb-6 text-sm">Start reading to track your progress.</p>
          <Link href="/" className="btn-tomo">Browse manga</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px border border-ink bg-ink">
            {stats.map((s) => (
              <div key={s.label} className="bg-paper px-6 py-6">
                <p className="eyebrow mb-2">{s.label}</p>
                <p className="font-display font-bold text-[42px] leading-none tabular-nums">
                  {s.value.toLocaleString()}
                </p>
                {s.suffix && <p className="text-[11px] text-mute-ink mt-1">{s.suffix}</p>}
              </div>
            ))}
          </div>

          {/* Most-read series */}
          {topSeries.length > 0 && (
            <div>
              <p className="eyebrow border-t border-ink pt-5 mb-6">Most read</p>
              <div className="space-y-0 divide-y divide-mute">
                {topSeries.map((item, i) => (
                  <div key={item.mangaId} className="flex items-center gap-4 py-4">
                    <span className="eyebrow w-6 text-right flex-none">{i + 1}</span>
                    <div className="relative w-10 h-14 flex-none overflow-hidden bg-mute">
                      {item.coverUrl && (
                        <Image
                          src={proxyImg(item.coverUrl)}
                          alt={item.mangaTitle}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/manga/${encodeURIComponent(item.mangaId)}`}
                        className="font-medium text-sm hover:underline line-clamp-1"
                      >
                        {item.mangaTitle}
                      </Link>
                    </div>
                    <div className="text-right flex-none">
                      <p className="font-display font-bold text-lg tabular-nums">{item.chapters}</p>
                      <p className="eyebrow">ch</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
