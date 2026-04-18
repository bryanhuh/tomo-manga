import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, bookmarks } from "@/lib/db";
import { eq, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const filterMangaId = searchParams.get("mangaId");
  const filterChapterId = searchParams.get("chapterId");

  const conditions = [eq(bookmarks.userId, session.user.id)];
  if (filterMangaId) conditions.push(eq(bookmarks.mangaId, filterMangaId));
  if (filterChapterId) conditions.push(eq(bookmarks.chapterId, filterChapterId));

  const items = await db
    .select()
    .from(bookmarks)
    .where(and(...conditions));
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { mangaId, chapterId, pageIndex, note } = await req.json();
  await db.insert(bookmarks).values({
    userId: session.user.id,
    mangaId,
    chapterId,
    pageIndex,
    note,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json();
  await db
    .delete(bookmarks)
    .where(and(eq(bookmarks.userId, session.user.id), eq(bookmarks.id, id)));
  return NextResponse.json({ ok: true });
}
