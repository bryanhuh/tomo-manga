import { MangaTile, MangaTileSkeleton } from "./MangaTile";
import type { MangaResult } from "@/lib/consumet/types";
import { cn } from "@/lib/utils";

interface Props {
  manga: MangaResult[];
  priorityCount?: number;
  className?: string;
  hrefFn?: (m: MangaResult) => string;
}

const gridCls = "grid grid-cols-2 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-8";

export function MangaGrid({ manga, priorityCount = 6, className, hrefFn }: Props) {
  return (
    <div className={cn(gridCls, className)}>
      {manga.map((m, i) => (
        <MangaTile key={m.id} manga={m} priority={i < priorityCount} href={hrefFn?.(m)} />
      ))}
    </div>
  );
}

export function MangaGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={gridCls}>
      {Array.from({ length: count }).map((_, i) => (
        <MangaTileSkeleton key={i} />
      ))}
    </div>
  );
}
