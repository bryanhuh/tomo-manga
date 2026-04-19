import Image from "next/image";
import Link from "next/link";

const BLUR_DATA =
  "data:image/gif;base64,R0lGODlhAQABAIAAAMLCwgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";

export interface SidebarItem {
  id: string;
  title: string;
  image: string;
  href: string;
  chapterNumber?: string;
}

interface Props {
  items: SidebarItem[];
}

export function ChartsSidebar({ items }: Props) {
  return (
    <div>
      {items.map((item, i) => (
        <Link
          key={item.id + i}
          href={item.href}
          className="group flex items-center gap-2.5 py-2 border-b border-mute hover:bg-paper transition-colors px-1.5 -mx-1.5 rounded-[4px] last:border-b-0"
        >
          <span className="w-5 shrink-0 text-[10px] tabular-nums font-bold text-mute-ink text-right">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="relative w-8 aspect-[2/3] shrink-0 overflow-hidden rounded-[3px] bg-mute">
            {item.image && (
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="32px"
                className="object-cover"
                placeholder="blur"
                blurDataURL={BLUR_DATA}
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-medium text-ink leading-[15px] line-clamp-2">
              {item.title}
            </p>
            {item.chapterNumber && (
              <p className="text-[10px] text-mute-ink mt-0.5">
                Ch. {item.chapterNumber}
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
