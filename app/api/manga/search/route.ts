import { NextRequest, NextResponse } from "next/server";
import { searchManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const page = Math.min(200, Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? 1)));

  if (!q || q.length < 1) {
    return NextResponse.json({ results: [], hasNextPage: false, currentPage: 1 });
  }

  const sanitized = q.slice(0, 100);
  const data = await searchManga(sanitized, page);

  const results = data.results.map((m) => ({
    ...m,
    image: proxyImg(m.image),
  }));

  return NextResponse.json({ ...data, results });
}
