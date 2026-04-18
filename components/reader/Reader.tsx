"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Settings2, ChevronLeft, ChevronRight, Bookmark } from "lucide-react";
import { useReaderStore } from "@/lib/reader-store";
import { useReaderShortcuts } from "./useReaderShortcuts";
import type { ChapterPage, Chapter } from "@/lib/consumet/types";
import { cn } from "@/lib/utils";

interface Props {
  pages: ChapterPage[];
  mangaId: string;
  mangaTitle: string;
  chapterId: string;
  chapterNumber?: string;
  prevChapter: Chapter | null;
  nextChapter: Chapter | null;
  coverUrl?: string;
}

export function Reader({
  pages,
  mangaId,
  mangaTitle,
  chapterId,
  chapterNumber,
  prevChapter,
  nextChapter,
  coverUrl,
}: Props) {
  const router = useRouter();
  const { layout, fit, direction, background, toggleFit, toggleDirection } = useReaderStore();
  const [pageIndex, setPageIndex] = useState(0);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isVertical = layout === "vertical";

  const showChrome = useCallback(() => {
    setChromeVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setChromeVisible(false), 3000);
  }, []);

  useEffect(() => {
    showChrome();
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, [showChrome]);

  const goNext = useCallback(() => {
    if (isVertical) return;
    setPageIndex((p) => Math.min(p + 1, pages.length - 1));
  }, [isVertical, pages.length]);

  const goPrev = useCallback(() => {
    if (isVertical) return;
    setPageIndex((p) => Math.max(p - 1, 0));
  }, [isVertical]);

  const exit = useCallback(() => {
    router.push(`/manga/${encodeURIComponent(mangaId)}`);
  }, [router, mangaId]);

  const bookmark = useCallback(async () => {
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mangaId, chapterId, pageIndex }),
    });
  }, [mangaId, chapterId, pageIndex]);

  useReaderShortcuts({
    onNext: goNext,
    onPrev: goPrev,
    onToggleFit: toggleFit,
    onToggleDirection: toggleDirection,
    onBookmark: bookmark,
    onExit: exit,
  });

  // Save progress on page change
  useEffect(() => {
    const t = setTimeout(() => {
      fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mangaId,
          mangaTitle,
          coverUrl,
          chapterId,
          chapterNumber,
          pageIndex,
        }),
      }).catch(() => {});
    }, 1000);
    return () => clearTimeout(t);
  }, [pageIndex, mangaId, mangaTitle, coverUrl, chapterId, chapterNumber]);

  const bgCls = background === "black" ? "bg-black" : "bg-white";

  return (
    <div
      className={cn("fixed inset-0 z-50 overflow-hidden", bgCls)}
      onClick={showChrome}
    >
      {/* Top chrome */}
      <div
        className={cn(
          "absolute top-0 inset-x-0 z-10 transition-opacity duration-200",
          chromeVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-black/80 text-white/90">
          <button onClick={exit} className="flex items-center gap-2 text-sm">
            <ArrowLeft size={16} />
            <span className="hidden sm:inline font-display font-medium">{mangaTitle}</span>
          </button>
          <div className="text-center">
            <p className="text-[11px] uppercase tracking-wider opacity-60">
              Ch. {chapterNumber ?? chapterId}
            </p>
            {!isVertical && (
              <p className="text-[11px] opacity-40">{pageIndex + 1} / {pages.length}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={bookmark} className="p-2 hover:bg-white/10 rounded-sm" aria-label="Bookmark">
              <Bookmark size={16} />
            </button>
            <button onClick={() => setSettingsOpen((v) => !v)} className="p-2 hover:bg-white/10 rounded-sm" aria-label="Settings">
              <Settings2 size={16} />
            </button>
          </div>
        </div>

        {/* Settings panel */}
        {settingsOpen && <ReaderSettingsPanel onClose={() => setSettingsOpen(false)} />}
      </div>

      {/* Pages */}
      {isVertical ? (
        <div className="h-full overflow-y-auto">
          <div className="flex flex-col items-center">
            {pages.map((p, i) => (
              <PageImage key={p.page} page={p} fit={fit} priority={i < 3} />
            ))}
            <div className="py-8 flex gap-4">
              {prevChapter && (
                <Link
                  href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(prevChapter.id)}`}
                  className="btn-tomo bg-paper text-ink"
                >
                  ← Previous chapter
                </Link>
              )}
              {nextChapter && (
                <Link
                  href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(nextChapter.id)}`}
                  className="btn-tomo bg-paper text-ink"
                >
                  Next chapter →
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          className="h-full flex items-center justify-center"
          onClick={(e) => {
            const x = e.clientX / window.innerWidth;
            if (x < 0.33) { if (direction === "rtl") goNext(); else goPrev(); }
            else if (x > 0.67) { if (direction === "rtl") goPrev(); else goNext(); }
          }}
        >
          <PageImage page={pages[pageIndex]} fit={fit} priority />
        </div>
      )}

      {/* Bottom chrome (horizontal mode) */}
      {!isVertical && (
        <div
          className={cn(
            "absolute bottom-0 inset-x-0 z-10 transition-opacity duration-200",
            chromeVisible ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          <div className="flex items-center justify-between px-4 py-3 bg-black/80 text-white/90">
            <button
              onClick={goPrev}
              disabled={pageIndex === 0}
              className="p-2 hover:bg-white/10 rounded-sm disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>
            <input
              type="range"
              min={0}
              max={pages.length - 1}
              value={pageIndex}
              onChange={(e) => setPageIndex(Number(e.target.value))}
              className="flex-1 mx-4 accent-white"
            />
            <button
              onClick={goNext}
              disabled={pageIndex === pages.length - 1}
              className="p-2 hover:bg-white/10 rounded-sm disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PageImage({ page, fit, priority }: { page: ChapterPage; fit: string; priority?: boolean }) {
  const imgCls = cn(
    "object-contain",
    fit === "width" ? "w-full h-auto" : fit === "height" ? "h-screen w-auto" : "max-w-none"
  );
  return (
    <div className="relative w-full flex justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={page.img}
        alt={`Page ${page.page}`}
        className={imgCls}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function ReaderSettingsPanel({ onClose }: { onClose: () => void }) {
  const { layout, fit, direction, background, setLayout, setFit, setDirection, setBackground } = useReaderStore();

  return (
    <div className="bg-black/90 text-white/90 px-4 py-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6">
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-2 opacity-50">Layout</p>
        {(["vertical", "horizontal", "double"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLayout(l)}
            className={cn("block text-xs py-1 capitalize", layout === l ? "opacity-100 font-medium" : "opacity-40 hover:opacity-70")}
          >
            {l}
          </button>
        ))}
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-2 opacity-50">Fit</p>
        {(["width", "height", "original"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFit(f)}
            className={cn("block text-xs py-1 capitalize", fit === f ? "opacity-100 font-medium" : "opacity-40 hover:opacity-70")}
          >
            {f}
          </button>
        ))}
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-2 opacity-50">Direction</p>
        {(["ltr", "rtl"] as const).map((d) => (
          <button
            key={d}
            onClick={() => setDirection(d)}
            className={cn("block text-xs py-1 uppercase", direction === d ? "opacity-100 font-medium" : "opacity-40 hover:opacity-70")}
          >
            {d}
          </button>
        ))}
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-widest mb-2 opacity-50">Background</p>
        {(["black", "white"] as const).map((b) => (
          <button
            key={b}
            onClick={() => setBackground(b)}
            className={cn("block text-xs py-1 capitalize", background === b ? "opacity-100 font-medium" : "opacity-40 hover:opacity-70")}
          >
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}
