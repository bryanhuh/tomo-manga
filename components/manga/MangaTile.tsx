import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { MangaResult } from "@/lib/consumet/types";

// 1×1 gray GIF — shown while the real cover loads
const BLUR_DATA =
  "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";

interface Props {
  manga: MangaResult;
  priority?: boolean;
  className?: string;
  href?: string;
}

export function MangaTile({ manga, priority, className, href }: Props) {
  const resolvedHref = href ?? manga.href ?? `/manga/${encodeURIComponent(manga.id)}`;
  return (
    <Link
      href={resolvedHref}
      className={cn("group block", className)}
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-mute">
        {manga.image ? (
          <Image
            src={manga.image}
            alt={manga.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            priority={priority}
            placeholder="blur"
            blurDataURL={BLUR_DATA}
          />
        ) : (
          <div className="w-full h-full bg-mute" />
        )}
      </div>
      <div className="mt-2 space-y-0.5">
        <p className="text-[13px] font-medium leading-[18px] line-clamp-2">{manga.title}</p>
        {manga.authors?.[0] && (
          <p className="text-[11px] text-mute-ink">{manga.authors[0]}</p>
        )}
      </div>
    </Link>
  );
}

export function MangaTileSkeleton() {
  return (
    <div>
      <div className="aspect-[2/3] skeleton" />
      <div className="mt-2 space-y-1.5">
        <div className="h-3.5 w-3/4 skeleton" />
        <div className="h-3 w-1/2 skeleton" />
      </div>
    </div>
  );
}
