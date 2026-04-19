import Image from "next/image";
import Link from "next/link";
import type { MangaResult } from "@/lib/consumet/types";

const BLUR_DATA =
  "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";

interface Props {
  items: MangaResult[];
}

export function HotUpdatesGrid({ items }: Props) {
  return (
    <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2">
      {items.slice(0, 14).map((manga, i) => (
        <Link
          key={manga.id}
          href={manga.href ?? `/manga/${encodeURIComponent(manga.id)}`}
          className="group relative block aspect-[2/3] overflow-hidden rounded-[6px] bg-mute"
        >
          {manga.image && (
            <Image
              src={manga.image}
              alt={manga.title}
              fill
              sizes="(max-width: 480px) 33vw, (max-width: 640px) 25vw, (max-width: 768px) 20vw, 15vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              priority={i < 7}
              placeholder="blur"
              blurDataURL={BLUR_DATA}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-2.5">
            <p className="text-[11px] font-semibold text-white leading-[14px] line-clamp-2">
              {manga.title}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function HotUpdatesGridSkeleton() {
  return (
    <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="aspect-[2/3] skeleton rounded-[6px]" />
      ))}
    </div>
  );
}
