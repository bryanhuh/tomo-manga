import { NextRequest, NextResponse } from "next/server";
import { getPopularManga } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";

export const revalidate = 3600;

export async function GET(_req: NextRequest) {
  const data = await getPopularManga();
  const results = data.map((m: { image: string }) => ({ ...m, image: proxyImg(m.image) }));
  return NextResponse.json({ results, hasNextPage: false, currentPage: 1 });
}
