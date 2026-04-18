import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u");
  if (!u) return new NextResponse("Missing u param", { status: 400 });

  let url: string;
  try {
    url = Buffer.from(u, "base64").toString("utf-8");
    new URL(url); // validate
  } catch {
    return new NextResponse("Invalid url", { status: 400 });
  }

  const upstream = await fetch(url, {
    headers: {
      Referer: "https://weebcentral.com/",
      "User-Agent": "Mozilla/5.0",
    },
  });

  if (!upstream.ok) {
    return new NextResponse("Upstream error", { status: upstream.status });
  }

  const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
  return new NextResponse(upstream.body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
