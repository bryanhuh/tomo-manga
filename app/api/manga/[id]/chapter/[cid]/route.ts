import { NextRequest, NextResponse } from "next/server";
import { getChapterPages } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string; cid: string }> }
) {
  const { cid } = await params;
  const pages = await getChapterPages(decodeURIComponent(cid));
  return NextResponse.json(pages.map((p) => ({ ...p, img: proxyImg(p.img) })));
}
