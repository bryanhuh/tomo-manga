import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, readingHistory } from "@/lib/db";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await db
    .select()
    .from(readingHistory)
    .where(eq(readingHistory.userId, session.user.id))
    .orderBy(desc(readingHistory.lastReadAt))
    .limit(100);
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { mangaId, mangaTitle, coverUrl, chapterId, chapterNumber, pageIndex } = body;
  await db
    .insert(readingHistory)
    .values({
      userId: session.user.id,
      mangaId,
      mangaTitle,
      coverUrl,
      chapterId,
      chapterNumber,
      pageIndex: pageIndex ?? 0,
      lastReadAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [readingHistory.userId, readingHistory.mangaId, readingHistory.chapterId],
      set: { pageIndex: pageIndex ?? 0, lastReadAt: new Date() },
    });
  return NextResponse.json({ ok: true });
}
