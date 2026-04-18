"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MangaTile } from "./MangaTile";
import type { MangaResult } from "@/lib/consumet/types";

interface Props {
  items: MangaResult[];
  hrefFn?: (m: MangaResult) => string;
}

export function MangaCarousel({ items, hrefFn }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!ref.current) return;
    const amount = ref.current.clientWidth * 0.75;
    ref.current.scrollBy({ left: dir === "right" ? amount : -amount, behavior: "smooth" });
  };

  return (
    <div className="relative group/carousel">
      <div
        ref={ref}
        className="flex gap-4 overflow-x-auto scrollbar-none snap-x snap-mandatory pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((m, i) => (
          <div key={m.id} className="w-[160px] md:w-[180px] flex-none snap-start">
            <MangaTile manga={m} priority={i < 4} href={hrefFn?.(m)} />
          </div>
        ))}
      </div>
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-[40%] -translate-y-1/2 -translate-x-4 hidden group-hover/carousel:flex items-center justify-center w-9 h-9 border border-ink bg-paper hover:bg-ink hover:text-paper transition-colors"
        aria-label="Scroll left"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-[40%] -translate-y-1/2 translate-x-4 hidden group-hover/carousel:flex items-center justify-center w-9 h-9 border border-ink bg-paper hover:bg-ink hover:text-paper transition-colors"
        aria-label="Scroll right"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
