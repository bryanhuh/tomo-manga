import { auth } from "@/lib/auth";
import { db, readingHistory } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/manga/SectionHeader";

export const metadata = { title: "History" };

function groupByDay(items: typeof readingHistory.$inferSelect[]) {
  const groups: Record<string, typeof items> = {};
  const now = new Date();
  for (const item of items) {
    const d = new Date(item.lastReadAt!);
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
    const label =
      diffDays === 0 ? "Today"
      : diffDays === 1 ? "Yesterday"
      : diffDays < 7 ? "This week"
      : "Earlier";
    (groups[label] ??= []).push(item);
  }
  return groups;
}

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const items = await db
    .select()
    .from(readingHistory)
    .where(eq(readingHistory.userId, session.user.id))
    .orderBy(desc(readingHistory.lastReadAt))
    .limit(100);

  const groups = groupByDay(items);
  const dayOrder = ["Today", "Yesterday", "This week", "Earlier"];

  return (
    <div className="tomo-container py-10">
      <SectionHeader eyebrow="Where you left off" title="Reading History" ruleBelow />
      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="heading-2 font-display mb-2">Nothing read yet</p>
          <Link href="/" className="btn-tomo mt-4">Start reading</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {dayOrder.filter((d) => groups[d]).map((day) => (
            <div key={day}>
              <p className="eyebrow mb-4">{day}</p>
              <div className="space-y-0 divide-y divide-mute">
                {groups[day].map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-4">
                    <div className="relative w-10 h-14 flex-none overflow-hidden bg-mute">
                      {item.coverUrl && (
                        <Image src={item.coverUrl} alt={item.mangaTitle} fill className="object-cover" sizes="40px" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/manga/${encodeURIComponent(item.mangaId)}`} className="font-medium text-sm hover:underline line-clamp-1">
                        {item.mangaTitle}
                      </Link>
                      <p className="text-[12px] text-mute-ink">
                        Ch. {item.chapterNumber ?? item.chapterId}
                        {item.pageIndex ? ` · p.${item.pageIndex + 1}` : ""}
                      </p>
                    </div>
                    <Link
                      href={`/read/${encodeURIComponent(item.mangaId)}/${encodeURIComponent(item.chapterId)}`}
                      className="btn-tomo text-[10px] whitespace-nowrap"
                    >
                      Continue
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
