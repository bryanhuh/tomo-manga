import { NextRequest, NextResponse } from "next/server";
import { getLatestManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";

export const revalidate = 900;

export async function GET(req: NextRequest) {
  const page = Math.min(10, Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? 1)));
  const data = await getLatestManga(page);
  const results = data.results.map((m) => ({ ...m, image: proxyImg(m.image) }));
  return NextResponse.json({ ...data, results });
}
