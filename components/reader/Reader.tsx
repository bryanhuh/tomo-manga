"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Settings2,
} from "lucide-react";
import { useReaderStore } from "@/lib/reader-store";
import { useReaderShortcuts } from "./useReaderShortcuts";
import { ReaderSettingsPanel } from "./ReaderSettingsPanel";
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

function getTouchDistance(t1: React.Touch, t2: React.Touch) {
  return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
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
  const {
    layout, fit, direction, background, filter, brightness, pageGap, zoom,
    tapZones, toggleFit, toggleDirection, setZoom,
  } = useReaderStore();

  const [pageIndex, setPageIndex] = useState(0);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bookmarkModal, setBookmarkModal] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState("");
  const [bookmarkedPages, setBookmarkedPages] = useState<Set<number>>(new Set());
  const [scrubHover, setScrubHover] = useState<{ pageIdx: number; x: number } | null>(null);

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const lastTapMs = useRef(0);

  const isVertical = layout === "vertical";
  const isDouble = layout === "double";

  const filterStyle = [
    filter === "sepia" ? "sepia(1)" : filter === "grayscale" ? "grayscale(1)" : "",
    brightness !== 1 ? `brightness(${brightness})` : "",
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  // ── Chrome auto-hide ──────────────────────────────────────────────────────
  const showChrome = useCallback(() => {
    setChromeVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setChromeVisible(false), 3000);
  }, []);

  useEffect(() => {
    showChrome();
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, [showChrome]);

  // ── Resume position from history ──────────────────────────────────────────
  useEffect(() => {
    fetch(
      `/api/history?mangaId=${encodeURIComponent(mangaId)}&chapterId=${encodeURIComponent(chapterId)}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (data?.pageIndex && data.pageIndex > 0 && data.pageIndex < pages.length) {
          setPageIndex(data.pageIndex);
        }
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load chapter bookmarks ────────────────────────────────────────────────
  useEffect(() => {
    fetch(
      `/api/bookmarks?mangaId=${encodeURIComponent(mangaId)}&chapterId=${encodeURIComponent(chapterId)}`
    )
      .then((r) => r.json())
      .then((data: { pageIndex: number }[]) => {
        if (Array.isArray(data)) {
          setBookmarkedPages(new Set(data.map((b) => b.pageIndex)));
        }
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Prefetch next chapter when near the end ───────────────────────────────
  useEffect(() => {
    if (nextChapter && pageIndex >= pages.length - 3) {
      router.prefetch(
        `/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(nextChapter.id)}`
      );
    }
  }, [pageIndex, pages.length, nextChapter, mangaId, router]);

  // ── Save progress (debounced) ─────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => {
      fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mangaId, mangaTitle, coverUrl, chapterId, chapterNumber, pageIndex }),
      }).catch(() => {});
    }, 1000);
    return () => clearTimeout(t);
  }, [pageIndex, mangaId, mangaTitle, coverUrl, chapterId, chapterNumber]);

  // ── Navigation ────────────────────────────────────────────────────────────
  const goNext = useCallback(() => {
    if (isVertical) return;
    setPageIndex((p) => Math.min(p + (isDouble ? 2 : 1), pages.length - 1));
  }, [isVertical, isDouble, pages.length]);

  const goPrev = useCallback(() => {
    if (isVertical) return;
    setPageIndex((p) => Math.max(p - (isDouble ? 2 : 1), 0));
  }, [isVertical, isDouble]);

  const exit = useCallback(() => {
    router.push(`/manga/${encodeURIComponent(mangaId)}`);
  }, [router, mangaId]);

  // ── Tap zones ─────────────────────────────────────────────────────────────
  const handlePageTap = useCallback(
    (e: React.MouseEvent) => {
      if (isVertical) { showChrome(); return; }
      const ratio = e.clientX / window.innerWidth;
      const raw: "left" | "center" | "right" =
        ratio < 0.33 ? "left" : ratio > 0.67 ? "right" : "center";
      // RTL flips left/right zone meaning
      const zone: "left" | "center" | "right" =
        direction === "rtl" && raw !== "center"
          ? raw === "left" ? "right" : "left"
          : raw;
      const action = tapZones[zone];
      if (action === "next") goNext();
      else if (action === "prev") goPrev();
      else if (action === "menu") showChrome();
      else showChrome();
    },
    [isVertical, direction, tapZones, goNext, goPrev, showChrome]
  );

  // ── Pinch & double-tap zoom ───────────────────────────────────────────────
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        pinchRef.current = { dist: getTouchDistance(e.touches[0]!, e.touches[1]!), zoom };
      } else if (e.touches.length === 1) {
        const now = Date.now();
        if (now - lastTapMs.current < 300) {
          setZoom(zoom > 1 ? 1 : 2);
        }
        lastTapMs.current = now;
      }
    },
    [zoom, setZoom]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        const newDist = getTouchDistance(e.touches[0]!, e.touches[1]!);
        const ratio = newDist / pinchRef.current.dist;
        setZoom(Math.min(3, Math.max(1, pinchRef.current.zoom * ratio)));
      }
    },
    [setZoom]
  );

  const handleTouchEnd = useCallback(() => {
    pinchRef.current = null;
  }, []);

  // ── Bookmark ──────────────────────────────────────────────────────────────
  const openBookmark = useCallback(() => {
    setBookmarkModal(true);
    setBookmarkNote("");
    if (hideTimer.current) clearTimeout(hideTimer.current);
  }, []);

  const submitBookmark = useCallback(async () => {
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mangaId, chapterId, pageIndex, note: bookmarkNote }),
    }).catch(() => {});
    setBookmarkedPages((prev) => new Set(prev).add(pageIndex));
    setBookmarkModal(false);
    showChrome();
  }, [mangaId, chapterId, pageIndex, bookmarkNote, showChrome]);

  useReaderShortcuts({
    onNext: goNext,
    onPrev: goPrev,
    onToggleFit: toggleFit,
    onToggleDirection: toggleDirection,
    onBookmark: openBookmark,
    onExit: exit,
  });

  // ── Scrubber thumbnail ────────────────────────────────────────────────────
  function onScrubberMove(e: React.MouseEvent<HTMLInputElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const pageIdx = Math.round(ratio * (pages.length - 1));
    setScrubHover({ pageIdx, x: e.clientX });
  }

  const bgCls = background === "black" ? "bg-black" : "bg-[#f5f0e8]";
  const chromeCls = "transition-opacity duration-300";
  const isPageBookmarked = bookmarkedPages.has(pageIndex);

  return (
    <div
      className={cn("fixed inset-0 z-50 overflow-hidden select-none", bgCls)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* ── Top chrome ─────────────────────────────────────────────────────── */}
      <div
        className={cn(
          "absolute top-0 inset-x-0 z-20",
          chromeCls,
          chromeVisible ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-black/85 text-white/90 backdrop-blur-sm">
          <button
            onClick={exit}
            className="flex items-center gap-2 text-sm hover:opacity-70 transition-opacity"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline font-display font-medium truncate max-w-[180px]">
              {mangaTitle}
            </span>
          </button>

          {/* Center: chapter + page count */}
          <div className="absolute left-1/2 -translate-x-1/2 text-center pointer-events-none">
            <p className="text-[11px] uppercase tracking-wider opacity-60">
              Ch. {chapterNumber ?? chapterId}
            </p>
            {!isVertical && (
              <p className="text-[11px] opacity-40">
                {pageIndex + 1}
                {isDouble && pages[pageIndex + 1] ? `–${pageIndex + 2}` : ""} / {pages.length}
              </p>
            )}
          </div>

          {/* Right: bookmark + settings */}
          <div className="flex items-center gap-1">
            <button
              onClick={openBookmark}
              className="p-2 hover:bg-white/10 rounded-sm transition-colors"
              aria-label="Bookmark page"
            >
              {isPageBookmarked ? (
                <BookmarkCheck size={16} className="text-amber-400" />
              ) : (
                <Bookmark size={16} />
              )}
            </button>
            <button
              onClick={() => {
                setSettingsOpen((v) => !v);
                if (hideTimer.current) clearTimeout(hideTimer.current);
              }}
              className="p-2 hover:bg-white/10 rounded-sm transition-colors"
              aria-label="Settings"
            >
              <Settings2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Page area ──────────────────────────────────────────────────────── */}
      <div className="h-full" onClick={handlePageTap}>
        {isVertical ? (
          /* Webtoon / long-strip */
          <div className="h-full overflow-y-auto pt-[52px] pb-[20px]">
            <div className="flex flex-col items-center" style={{ gap: `${pageGap}px` }}>
              {pages.map((p, i) => (
                <PageImg
                  key={p.page}
                  src={p.img}
                  alt={`Page ${p.page}`}
                  fit={fit}
                  zoom={zoom}
                  filterStyle={filterStyle}
                  priority={i < 3}
                />
              ))}
              <ChapterFooterNav
                prevChapter={prevChapter}
                nextChapter={nextChapter}
                mangaId={mangaId}
              />
            </div>
          </div>
        ) : isDouble ? (
          /* Double-page spread */
          <div className="h-full flex items-center justify-center pt-[52px] pb-[52px] overflow-hidden">
            <div
              className={cn(
                "flex items-center h-full",
                direction === "rtl" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <PageImg
                src={pages[pageIndex]?.img}
                alt={`Page ${pageIndex + 1}`}
                fit="height"
                zoom={zoom}
                filterStyle={filterStyle}
                priority
              />
              {pages[pageIndex + 1] && (
                <PageImg
                  src={pages[pageIndex + 1].img}
                  alt={`Page ${pageIndex + 2}`}
                  fit="height"
                  zoom={zoom}
                  filterStyle={filterStyle}
                  priority
                />
              )}
            </div>
          </div>
        ) : (
          /* Single-page paginated */
          <div className="h-full flex items-center justify-center pt-[52px] pb-[52px] overflow-hidden">
            <PageImg
              src={pages[pageIndex]?.img}
              alt={`Page ${pageIndex + 1}`}
              fit={fit}
              zoom={zoom}
              filterStyle={filterStyle}
              priority
            />
            {/* Preload adjacent pages */}
            {pages[pageIndex + 1] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pages[pageIndex + 1].img} className="hidden" alt="" />
            )}
            {pages[pageIndex + 2] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pages[pageIndex + 2].img} className="hidden" alt="" />
            )}
          </div>
        )}
      </div>

      {/* ── Bottom chrome (paginated + double) ─────────────────────────────── */}
      {!isVertical && (
        <div
          className={cn(
            "absolute bottom-0 inset-x-0 z-20",
            chromeCls,
            chromeVisible ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          {/* Thumbnail scrubber preview */}
          {scrubHover && (
            <div
              className="absolute bottom-full mb-2 pointer-events-none z-30 -translate-x-1/2"
              style={{ left: scrubHover.x }}
            >
              <div className="bg-black/90 border border-white/15 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pages[scrubHover.pageIdx]?.img}
                  alt=""
                  className="w-14 h-20 object-cover"
                />
                <p className="text-white/60 text-[9px] text-center py-1 tracking-wider">
                  {scrubHover.pageIdx + 1}
                </p>
              </div>
            </div>
          )}

          <div className="bg-black/85 backdrop-blur-sm">
            <div className="flex items-center px-3 py-2.5 text-white/90">
              <button
                onClick={goPrev}
                disabled={pageIndex === 0}
                className="p-2 hover:bg-white/10 rounded-sm disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex-1 mx-2">
                <input
                  type="range"
                  min={0}
                  max={pages.length - 1}
                  value={pageIndex}
                  onChange={(e) => setPageIndex(Number(e.target.value))}
                  onMouseMove={onScrubberMove}
                  onMouseLeave={() => setScrubHover(null)}
                  className="w-full accent-white cursor-pointer"
                />
              </div>
              <button
                onClick={goNext}
                disabled={pageIndex >= pages.length - 1}
                className="p-2 hover:bg-white/10 rounded-sm disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Chapter prev/next links */}
            {(prevChapter || nextChapter) && (
              <div className="flex justify-between px-4 pb-2.5 text-[11px] text-white/40">
                {prevChapter ? (
                  <Link
                    href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(prevChapter.id)}`}
                    className="hover:text-white/80 transition-colors"
                  >
                    ← Ch. {prevChapter.chapterNumber ?? "prev"}
                  </Link>
                ) : (
                  <span />
                )}
                {nextChapter ? (
                  <Link
                    href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(nextChapter.id)}`}
                    className="hover:text-white/80 transition-colors"
                  >
                    Ch. {nextChapter.chapterNumber ?? "next"} →
                  </Link>
                ) : (
                  <span />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Settings panel ──────────────────────────────────────────────────── */}
      <ReaderSettingsPanel
        open={settingsOpen}
        onClose={() => { setSettingsOpen(false); showChrome(); }}
        isVertical={isVertical}
      />

      {/* ── Bookmark modal ───────────────────────────────────────────────────── */}
      {bookmarkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-[#111] border border-white/15 w-80 p-5">
            <p className="text-[11px] uppercase tracking-widest opacity-50 mb-3">
              Bookmark — Page {pageIndex + 1}
            </p>
            <textarea
              autoFocus
              placeholder="Add a note (optional)"
              value={bookmarkNote}
              onChange={(e) => setBookmarkNote(e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/15 text-white/90 text-sm px-3 py-2 resize-none focus:outline-none focus:border-white/40 placeholder:opacity-30"
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={submitBookmark}
                className="flex-1 py-2 bg-white text-black text-xs uppercase tracking-wider font-medium hover:bg-white/90 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => { setBookmarkModal(false); showChrome(); }}
                className="flex-1 py-2 border border-white/20 text-white/60 text-xs uppercase tracking-wider hover:border-white/50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function PageImg({
  src,
  alt,
  fit,
  zoom,
  filterStyle,
  priority,
}: {
  src: string;
  alt: string;
  fit: string;
  zoom: number;
  filterStyle?: string;
  priority?: boolean;
}) {
  const sizeCls =
    fit === "width"
      ? "w-full h-auto"
      : fit === "height"
      ? "h-screen w-auto"
      : "max-w-none";

  return (
    <div className="relative flex justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={cn("object-contain", sizeCls)}
        style={{
          transform: zoom !== 1 ? `scale(${zoom})` : undefined,
          transformOrigin: "top center",
          filter: filterStyle,
        }}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

function ChapterFooterNav({
  prevChapter,
  nextChapter,
  mangaId,
}: {
  prevChapter: Chapter | null;
  nextChapter: Chapter | null;
  mangaId: string;
}) {
  if (!prevChapter && !nextChapter) return null;
  return (
    <div className="py-8 flex gap-3 flex-wrap justify-center">
      {prevChapter && (
        <Link
          href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(prevChapter.id)}`}
          className="btn-tomo text-white border-white/30 hover:bg-white hover:text-black"
        >
          ← Ch. {prevChapter.chapterNumber ?? "Previous"}
        </Link>
      )}
      {nextChapter && (
        <Link
          href={`/read/${encodeURIComponent(mangaId)}/${encodeURIComponent(nextChapter.id)}`}
          className="btn-tomo text-white border-white/30 hover:bg-white hover:text-black"
        >
          Ch. {nextChapter.chapterNumber ?? "Next"} →
        </Link>
      )}
    </div>
  );
}
