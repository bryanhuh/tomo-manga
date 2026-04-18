import { getChapterPages, getMangaInfo } from "@/lib/consumet/client";
import { Reader } from "@/components/reader/Reader";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ mangaId: string[] }>;
  searchParams: Promise<{ c?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { mangaId } = await params;
  try {
    const manga = await getMangaInfo(mangaId.join("/"));
    return { title: `Reading — ${manga.title}` };
  } catch {
    return { title: "Reader — Tomo" };
  }
}

export default async function ReadPage({ params, searchParams }: Props) {
  const { mangaId } = await params;
  const { c } = await searchParams;

  const decodedMangaId = mangaId.join("/");
  const decodedChapterId = c ? decodeURIComponent(c) : null;

  if (!decodedChapterId) notFound();

  let pages: Awaited<ReturnType<typeof getChapterPages>>;
  let manga: Awaited<ReturnType<typeof getMangaInfo>>;

  try {
    [pages, manga] = await Promise.all([
      getChapterPages(decodedChapterId),
      getMangaInfo(decodedMangaId),
    ]);
  } catch {
    notFound();
  }

  const chapters = manga.chapters ?? [];
  const currentIdx = chapters.findIndex((c) => c.id === decodedChapterId);
  const prevChapter = currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;
  const nextChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const current = chapters[currentIdx];

  return (
    <Reader
      pages={pages}
      mangaId={decodedMangaId}
      mangaTitle={manga.title}
      chapterId={decodedChapterId}
      chapterNumber={current?.chapterNumber}
      prevChapter={prevChapter}
      nextChapter={nextChapter}
      coverUrl={manga.image}
    />
  );
}
