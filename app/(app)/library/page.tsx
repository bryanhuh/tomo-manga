import { auth } from "@/lib/auth";
import { db, library } from "@/lib/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/manga/SectionHeader";

export const metadata = { title: "Library" };

export default async function LibraryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const items = await db
    .select()
    .from(library)
    .where(eq(library.userId, session.user.id))
    .orderBy(library.addedAt);

  return (
    <div className="tomo-container py-10">
      <SectionHeader eyebrow={`${items.length} series`} title="Your Library" ruleBelow />
      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="heading-2 font-display mb-2">Nothing saved yet</p>
          <p className="text-mute-ink mb-6">Add manga from any series page.</p>
          <Link href="/" className="btn-tomo">Browse manga</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-8">
          {items.map((item) => (
            <Link key={item.mangaId} href={`/manga/${encodeURIComponent(item.mangaId)}`} className="group block">
              <div className="relative aspect-[2/3] overflow-hidden bg-mute">
                {item.coverUrl && (
                  <Image
                    src={item.coverUrl}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 50vw, 16vw"
                  />
                )}
              </div>
              <p className="mt-2 text-[13px] font-medium leading-[18px] line-clamp-2">{item.title}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
