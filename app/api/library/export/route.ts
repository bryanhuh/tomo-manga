import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, library } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await db
    .select({
      mangaId: library.mangaId,
      title: library.title,
      coverUrl: library.coverUrl,
      status: library.status,
      totalChapters: library.totalChapters,
      addedAt: library.addedAt,
    })
    .from(library)
    .where(eq(library.userId, session.user.id));

  const format = req.nextUrl.searchParams.get("format") ?? "json";

  if (format === "csv") {
    const header = "mangaId,title,status,totalChapters,addedAt";
    const rows = items.map((r) =>
      [
        `"${r.mangaId}"`,
        `"${r.title.replace(/"/g, '""')}"`,
        r.status ?? "",
        r.totalChapters ?? "",
        r.addedAt?.toISOString() ?? "",
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="tomo-library-${Date.now()}.csv"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(items, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="tomo-library-${Date.now()}.json"`,
    },
  });
}
