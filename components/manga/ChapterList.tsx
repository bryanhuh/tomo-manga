"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Chapter } from "@/lib/consumet/types";
import { cn } from "@/lib/utils";

interface Props {
  mangaId: string;
  chapters: Chapter[];
  readChapterIds?: Set<string>;
}

export function ChapterList({ mangaId, chapters, readChapterIds }: Props) {
  const [asc, setAsc] = useState(false);
  const sorted = asc ? [...chapters].reverse() : chapters;

  return (
    <div>
      <div className="flex items-center justify-between py-3 border-t border-ink">
        <span className="caption">{chapters.length} chapters</span>
        <button
          onClick={() => setAsc((v) => !v)}
          className="flex items-center gap-1 text-[11px] uppercase tracking-[0.06em] font-medium hover:text-mute-ink transition-colors"
        >
          {asc ? "Oldest first" : "Newest first"}
          {asc ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>
      <div className="divide-y divide-mute">
        {sorted.map((ch) => {
          const read = readChapterIds?.has(ch.id);
          return (
            <Link
              key={ch.id}
              href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(ch.id)}`}
              className="flex items-center justify-between py-3 group hover:bg-mute/50 -mx-4 px-4 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full flex-none",
                    read ? "bg-mute-ink" : "bg-ink"
                  )}
                />
                <div>
                  <span className={cn("text-sm font-medium", read && "text-mute-ink")}>
                    Ch. {ch.chapterNumber ?? ch.id}
                  </span>
                  {ch.title && (
                    <span className="ml-2 text-[12px] text-mute-ink hidden sm:inline">
                      {ch.title}
                    </span>
                  )}
                </div>
              </div>
              {ch.releaseDate && (
                <span className="text-[11px] text-mute-ink whitespace-nowrap">
                  {new Date(ch.releaseDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
