import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { MangaResult } from "@/lib/consumet/types";

const BLUR_DATA =
  "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";

interface Props {
  items: MangaResult[];
}

export function LatestUpdatesList({ items }: Props) {
  return (
    <div>
      {items.slice(0, 20).map((manga, i) => {
        const href = manga.href ?? `/manga/${encodeURIComponent(manga.id)}`;
        const isOngoing = manga.status?.toLowerCase() === "ongoing";
        return (
          <Link
            key={manga.id}
            href={href}
            className="group flex items-center gap-3 py-2.5 border-b border-mute hover:bg-mute transition-colors px-2 -mx-2 rounded-[4px]"
          >
            <span className="w-5 shrink-0 text-[11px] tabular-nums text-mute-ink text-right">
              {i + 1}
            </span>
            <div className="relative w-10 aspect-[2/3] shrink-0 overflow-hidden rounded-[3px] bg-mute">
              {manga.image && (
                <Image
                  src={manga.image}
                  alt={manga.title}
                  fill
                  sizes="40px"
                  className="object-cover"
                  placeholder="blur"
                  blurDataURL={BLUR_DATA}
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-ink leading-[17px] line-clamp-1">
                {manga.title}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                {manga.authors?.[0] && (
                  <span className="text-[11px] text-mute-ink truncate max-w-[140px]">
                    {manga.authors[0]}
                  </span>
                )}
                {manga.genres?.[0] && (
                  <span className="text-[10px] text-mute-ink bg-mute px-1.5 py-0.5 rounded-[3px] shrink-0">
                    {manga.genres[0]}
                  </span>
                )}
              </div>
            </div>
            {manga.status && (
              <span
                className={cn(
                  "shrink-0 self-center text-[10px] px-1.5 py-0.5 rounded-[3px] font-medium uppercase tracking-wide whitespace-nowrap",
                  isOngoing ? "text-accent" : "bg-mute text-mute-ink"
                )}
                style={isOngoing ? { background: "rgba(230,57,70,0.12)" } : undefined}
              >
                {manga.status}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
