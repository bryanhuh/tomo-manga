import { getMangaInfo, browseByGenre } from "@/lib/consumet/client";
import { ChapterList } from "@/components/manga/ChapterList";
import { AddToLibraryButton } from "@/components/manga/AddToLibraryButton";
import { auth } from "@/lib/auth";
import { db, readingHistory, library } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { proxyImg } from "@/lib/image-proxy";
import { MangaCarousel } from "@/components/manga/MangaCarousel";
import { SectionHeader } from "@/components/manga/SectionHeader";

export const revalidate = 1800;

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  try {
    const manga = await getMangaInfo(decodeURIComponent(id));
    return { title: manga.title };
  } catch {
    return { title: "Manga" };
  }
}

export default async function MangaPage({ params }: Props) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  let manga;
  try {
    manga = await getMangaInfo(decodedId);
  } catch {
    notFound();
  }

  const session = await auth();
  let inLibrary = false;
  let readChapterIds = new Set<string>();

  const totalChapters = manga.chapters?.length ?? 0;

  if (session?.user?.id) {
    const [libEntry] = await db
      .select({ mangaId: library.mangaId })
      .from(library)
      .where(and(eq(library.userId, session.user.id), eq(library.mangaId, decodedId)))
      .limit(1);
    inLibrary = !!libEntry;

    // Keep totalChapters fresh in library entry (fire-and-forget)
    if (inLibrary && totalChapters > 0) {
      db.update(library)
        .set({ totalChapters, updatedAt: new Date() })
        .where(and(eq(library.userId, session.user.id), eq(library.mangaId, decodedId)))
        .catch(() => {});
    }

    const historyRows = await db
      .select({ chapterId: readingHistory.chapterId })
      .from(readingHistory)
      .where(and(eq(readingHistory.userId, session.user.id), eq(readingHistory.mangaId, decodedId)));
    readChapterIds = new Set(historyRows.map((r) => r.chapterId));
  }

  const firstChapter = manga.chapters?.[manga.chapters.length - 1];
  const continueChapter = manga.chapters?.find((ch) => readChapterIds.has(ch.id));

  // Similar titles: fetch by first genre, exclude current manga
  let similarItems: Awaited<ReturnType<typeof browseByGenre>>["results"] = [];
  const firstGenre = manga.genres?.[0];
  if (firstGenre) {
    try {
      const { results } = await browseByGenre(firstGenre);
      similarItems = results
        .filter((m) => m.id !== decodedId)
        .slice(0, 12)
        .map((m) => ({ ...m, image: proxyImg(m.image) }));
    } catch {
      // Non-critical — skip silently
    }
  }

  return (
    <div className="tomo-container py-10">
      <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-10">
        {/* Cover */}
        <div className="md:sticky md:top-20 self-start">
          <div className="relative aspect-[2/3] overflow-hidden bg-mute">
            {manga.image && (
              <Image
                src={manga.image}
                alt={manga.title}
                fill
                className="object-cover"
                priority
                sizes="280px"
              />
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {continueChapter ? (
              <Link
                href={`/read/${encodeURIComponent(decodedId)}/${encodeURIComponent(continueChapter.id)}`}
                className="btn-tomo-filled text-center"
              >
                Continue reading
              </Link>
            ) : firstChapter ? (
              <Link
                href={`/read/${encodeURIComponent(decodedId)}/${encodeURIComponent(firstChapter.id)}`}
                className="btn-tomo-filled text-center"
              >
                Start reading
              </Link>
            ) : null}
            <AddToLibraryButton
              mangaId={decodedId}
              title={manga.title}
              coverUrl={manga.image}
              totalChapters={totalChapters}
              initialInLibrary={inLibrary}
            />
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="border-t border-ink pt-6 mb-8">
            {manga.status && <p className="eyebrow mb-2">{manga.status}</p>}
            <h1 className="heading-1 font-display mb-2">{manga.title}</h1>
            {manga.authors?.length && (
              <p className="text-mute-ink text-sm">
                {manga.authors.map((a, i) => (
                  <span key={a}>
                    {i > 0 && ", "}
                    <Link
                      href={`/author/${encodeURIComponent(a)}`}
                      className="hover:text-ink transition-colors"
                    >
                      {a}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            {manga.genres?.length && (
              <div className="flex flex-wrap gap-2 mt-4">
                {manga.genres.map((g) => (
                  <Link
                    key={g}
                    href={`/search?genre=${encodeURIComponent(g)}`}
                    className="caption border border-mute-ink px-2 py-0.5 hover:border-ink hover:text-ink transition-colors"
                  >
                    {g}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {manga.description && (
            <div className="mb-8">
              <p className="text-sm text-mute-ink leading-relaxed">{manga.description}</p>
            </div>
          )}

          {manga.chapters && manga.chapters.length > 0 && (
            <ChapterList
              mangaId={decodedId}
              chapters={manga.chapters}
              readChapterIds={readChapterIds}
            />
          )}
        </div>
      </div>

      {similarItems.length > 0 && (
        <section className="mt-16">
          <SectionHeader
            eyebrow={firstGenre ?? "Similar"}
            title="More Like This"
            ruleAbove
            action={
              firstGenre ? (
                <Link
                  href={`/search?genre=${encodeURIComponent(firstGenre)}`}
                  className="eyebrow hover:text-ink transition-colors"
                >
                  Browse genre →
                </Link>
              ) : undefined
            }
          />
          <div className="mt-6">
            <MangaCarousel items={similarItems} />
          </div>
        </section>
      )}
    </div>
  );
}
