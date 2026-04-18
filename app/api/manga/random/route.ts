import { getPopularManga } from "@/lib/consumet/client";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const popular = await getPopularManga();
    if (!popular.length) return NextResponse.json({ error: "No manga available" }, { status: 503 });
    const pick = popular[Math.floor(Math.random() * popular.length)];
    return NextResponse.json({ id: pick.id });
  } catch {
    return NextResponse.json({ error: "Consumet not reachable" }, { status: 503 });
  }
}
