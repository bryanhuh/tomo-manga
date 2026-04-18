import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, library } from "@/lib/db";
import { eq, and, inArray } from "drizzle-orm";

const VALID_STATUSES = ["reading", "completed", "on_hold", "dropped", "plan_to_read"] as const;
type Status = (typeof VALID_STATUSES)[number];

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
  const { mangaId, title, coverUrl, totalChapters } = body;
  if (!mangaId || !title) return NextResponse.json({ error: "mangaId and title required" }, { status: 400 });
  await db
    .insert(library)
    .values({ userId: session.user.id, mangaId, title, coverUrl, totalChapters })
    .onConflictDoUpdate({
      target: [library.userId, library.mangaId],
      set: { totalChapters, updatedAt: new Date() },
    });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { mangaIds, status } = body as { mangaIds: string[]; status: Status };

  if (!Array.isArray(mangaIds) || mangaIds.length === 0)
    return NextResponse.json({ error: "mangaIds required" }, { status: 400 });
  if (!VALID_STATUSES.includes(status))
    return NextResponse.json({ error: "invalid status" }, { status: 400 });

  await db
    .update(library)
    .set({ status, updatedAt: new Date() })
    .where(
      and(
        eq(library.userId, session.user.id),
        inArray(library.mangaId, mangaIds)
      )
    );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();

  // Accept either { mangaId } (single) or { mangaIds } (bulk)
  const mangaIds: string[] = body.mangaIds ?? (body.mangaId ? [body.mangaId] : []);
  if (mangaIds.length === 0) return NextResponse.json({ error: "mangaId(s) required" }, { status: 400 });

  await db
    .delete(library)
    .where(
      and(
        eq(library.userId, session.user.id),
        inArray(library.mangaId, mangaIds)
      )
    );
  return NextResponse.json({ ok: true });
}
