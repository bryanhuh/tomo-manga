import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, library } from "@/lib/db";

interface ImportRow {
  mangaId: string;
  title: string;
  coverUrl?: string;
  status?: string;
  totalChapters?: number;
}

const VALID_STATUSES = new Set(["reading", "completed", "on_hold", "dropped", "plan_to_read"]);

function sanitizeRow(row: Partial<ImportRow>): ImportRow | null {
  if (!row.mangaId || !row.title) return null;
  return {
    mangaId: String(row.mangaId).slice(0, 500),
    title: String(row.title).slice(0, 500),
    coverUrl: row.coverUrl ? String(row.coverUrl).slice(0, 2000) : undefined,
    status: VALID_STATUSES.has(String(row.status ?? "")) ? String(row.status) : "reading",
    totalChapters: row.totalChapters ? Number(row.totalChapters) : undefined,
  };
}

function parseCSV(text: string): ImportRow[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0]!.split(",").map((h) => h.replace(/"/g, "").trim());
  return lines
    .slice(1)
    .map((line) => {
      const values = line.split(",").map((v) => v.replace(/^"|"$/g, "").replace(/""/g, '"').trim());
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = values[i] ?? ""; });
      return sanitizeRow(row as Partial<ImportRow>);
    })
    .filter((r): r is ImportRow => r !== null);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const contentType = req.headers.get("content-type") ?? "";
  let rows: ImportRow[] = [];

  if (contentType.includes("application/json")) {
    const body = await req.json();
    const rawRows: Partial<ImportRow>[] = Array.isArray(body) ? body : [];
    rows = rawRows.map(sanitizeRow).filter((r): r is ImportRow => r !== null);
  } else if (contentType.includes("text/csv") || contentType.includes("text/plain")) {
    const text = await req.text();
    rows = parseCSV(text);
  } else {
    return NextResponse.json({ error: "Unsupported content-type" }, { status: 415 });
  }

  if (rows.length === 0) return NextResponse.json({ imported: 0 });

  // Batch upsert in chunks of 50
  const chunks = Array.from({ length: Math.ceil(rows.length / 50) }, (_, i) =>
    rows.slice(i * 50, i * 50 + 50)
  );

  for (const chunk of chunks) {
    await db
      .insert(library)
      .values(
        chunk.map((r) => ({
          userId: session.user!.id!,
          mangaId: r.mangaId,
          title: r.title,
          coverUrl: r.coverUrl,
          status: r.status ?? "reading",
          totalChapters: r.totalChapters,
        }))
      )
      .onConflictDoNothing();
  }

  return NextResponse.json({ imported: rows.length });
}
