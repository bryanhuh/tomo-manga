import { auth } from "@/lib/auth";
import { db, library, readingHistory } from "@/lib/db";
import { eq, desc, asc, sql, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SectionHeader } from "@/components/manga/SectionHeader";
import { LibraryGrid, type LibraryItem } from "@/components/manga/LibraryGrid";

export const metadata = { title: "Library" };

const STATUSES = [
  { value: "all", label: "All" },
  { value: "reading", label: "Reading" },
  { value: "completed", label: "Completed" },
  { value: "on_hold", label: "On Hold" },
  { value: "dropped", label: "Dropped" },
  { value: "plan_to_read", label: "Plan to Read" },
] as const;

const SORTS = [
  { value: "added_desc", label: "Recently Added" },
  { value: "added_asc", label: "Oldest First" },
  { value: "title_asc", label: "Title A–Z" },
  { value: "title_desc", label: "Title Z–A" },
] as const;

type SortValue = (typeof SORTS)[number]["value"];

interface PageProps {
  searchParams: Promise<{ status?: string; sort?: string }>;
}

function tabCn(active: boolean) {
  return [
    "flex items-center gap-1.5 px-4 py-2.5 text-[12px] uppercase tracking-wider font-medium whitespace-nowrap border-b-2 transition-colors",
    active ? "border-ink text-ink" : "border-transparent text-mute-ink hover:text-ink",
  ].join(" ");
}

function sortCn(active: boolean) {
  return [
    "text-[11px] uppercase tracking-wider px-2.5 py-1 border transition-colors",
    active ? "bg-ink text-paper border-ink" : "border-ink text-mute-ink hover:text-ink",
  ].join(" ");
}

export default async function LibraryPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { status = "all", sort = "added_desc" } = await searchParams;

  const orderMap = {
    added_desc: desc(library.addedAt),
    added_asc: asc(library.addedAt),
    title_asc: asc(library.title),
    title_desc: desc(library.title),
  } as const;
  const orderClause = orderMap[(sort as SortValue)] ?? desc(library.addedAt);

  const whereClause =
    status !== "all"
      ? and(eq(library.userId, session.user.id), eq(library.status, status))
      : eq(library.userId, session.user.id);

  // Chapters read per manga
  const readCounts = await db
    .select({
      mangaId: readingHistory.mangaId,
      chaptersRead: sql<number>`count(distinct ${readingHistory.chapterId})::int`,
    })
    .from(readingHistory)
    .where(eq(readingHistory.userId, session.user.id))
    .groupBy(readingHistory.mangaId);

  const readMap = new Map(readCounts.map((r) => [r.mangaId, r.chaptersRead]));

  const [rawItems, allItems] = await Promise.all([
    db.select().from(library).where(whereClause).orderBy(orderClause),
    db
      .select({ mangaId: library.mangaId, status: library.status })
      .from(library)
      .where(eq(library.userId, session.user.id)),
  ]);

  const items: LibraryItem[] = rawItems.map((row) => ({
    mangaId: row.mangaId,
    title: row.title,
    coverUrl: row.coverUrl,
    status: row.status,
    totalChapters: row.totalChapters,
    addedAt: row.addedAt,
    chaptersRead: readMap.get(row.mangaId) ?? 0,
  }));

  const countByStatus = allItems.reduce<Record<string, number>>((acc, row) => {
    acc["all"] = (acc["all"] ?? 0) + 1;
    acc[row.status ?? "reading"] = (acc[row.status ?? "reading"] ?? 0) + 1;
    return acc;
  }, {});

  const total = countByStatus["all"] ?? 0;

  return (
    <div className="tomo-container py-10">
      <SectionHeader eyebrow={`${total} series`} title="Your Library" ruleBelow />

      {/* Filter tabs */}
      <div className="mt-6 flex items-center border-b border-ink overflow-x-auto">
        {STATUSES.map(({ value, label }) => {
          const count = value === "all" ? countByStatus["all"] : countByStatus[value];
          const active = status === value;
          return (
            <Link
              key={value}
              href={`/library?status=${value}&sort=${sort}`}
              className={tabCn(active)}
            >
              {label}
              {count !== undefined && (
                <span className="text-[10px] opacity-50">({count})</span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        {/* Sort controls */}
        <div className="flex items-center justify-end mb-6 gap-2 flex-wrap">
          <span className="eyebrow mr-1">Sort</span>
          {SORTS.map(({ value, label }) => (
            <Link
              key={value}
              href={`/library?status=${status}&sort=${value}`}
              className={sortCn(sort === value)}
            >
              {label}
            </Link>
          ))}
        </div>

        {total === 0 ? (
          <div className="py-20 text-center">
            <p className="heading-2 font-display mb-2">Nothing saved yet</p>
            <p className="text-mute-ink mb-6">Add manga from any series page.</p>
            <Link href="/" className="btn-tomo">Browse manga</Link>
          </div>
        ) : (
          <LibraryGrid items={items} />
        )}
      </div>
    </div>
  );
}
