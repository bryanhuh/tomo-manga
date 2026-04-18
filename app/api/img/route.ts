import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

const REFERER_MAP: Record<string, string> = {
  "cdn.readdetectiveconan.com": "https://www.mangapill.com/",
  "mangapill.com": "https://www.mangapill.com/",
  "s4.anilist.co": "https://anilist.co/",
  "mangadex.org": "https://mangadex.org/",
  "weebcentral.com": "https://weebcentral.com/",
};

function refererFor(url: string): string {
  try {
    const { hostname } = new URL(url);
    for (const [key, referer] of Object.entries(REFERER_MAP)) {
      if (hostname.endsWith(key)) return referer;
    }
  } catch {}
  return "https://www.google.com/";
}

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u");
  if (!u) return new NextResponse("Missing u param", { status: 400 });

  let url: string;
  try {
    url = Buffer.from(u, "base64").toString("utf-8");
    new URL(url);
  } catch {
    return new NextResponse("Invalid url", { status: 400 });
  }

  const upstream = await fetch(url, {
    headers: {
      Referer: refererFor(url),
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    },
  });

  if (!upstream.ok) {
    return new NextResponse("Upstream error", { status: upstream.status });
  }

  const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
  return new NextResponse(upstream.body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=604800, immutable",
    },
  });
}
