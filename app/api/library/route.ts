import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, library } from "@/lib/db";
import { eq, and } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await db.select().from(library).where(eq(library.userId, session.user.id));
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { mangaId, title, coverUrl } = body;
  if (!mangaId || !title) return NextResponse.json({ error: "mangaId and title required" }, { status: 400 });
  await db
    .insert(library)
    .values({ userId: session.user.id, mangaId, title, coverUrl })
    .onConflictDoNothing();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { mangaId } = await req.json();
  await db
    .delete(library)
    .where(and(eq(library.userId, session.user.id), eq(library.mangaId, mangaId)));
  return NextResponse.json({ ok: true });
}
