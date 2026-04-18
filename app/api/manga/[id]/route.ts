import { NextRequest, NextResponse } from "next/server";
import { getMangaInfo } from "@/lib/consumet/client";
import { proxyImg } from "@/lib/image-proxy";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getMangaInfo(decodeURIComponent(id));
  return NextResponse.json({ ...data, image: proxyImg(data.image) });
}
