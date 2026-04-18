"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X, Loader2 } from "lucide-react";
import { MangaGrid, MangaGridSkeleton } from "@/components/manga/MangaGrid";
import type { MangaResult } from "@/lib/consumet/types";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: Props) {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQ("");
      setDebouncedQ("");
    }
  }, [open]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [onClose]);

  const { data, isFetching } = useQuery<{ results: MangaResult[]; hasNextPage: boolean }>({
    queryKey: ["search", debouncedQ],
    queryFn: async () => {
      const res = await fetch(`/api/manga/search?q=${encodeURIComponent(debouncedQ)}`);
      return res.json();
    },
    enabled: debouncedQ.length >= 1,
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-paper overflow-y-auto">
      <div className="tomo-container">
        <div className="flex items-center gap-4 h-14 border-b border-ink">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search manga…"
            className="flex-1 text-[18px] font-display font-medium bg-transparent outline-none placeholder:text-mute-ink"
          />
          {isFetching && <Loader2 size={18} className="animate-spin text-mute-ink" />}
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center hover:bg-mute transition-colors"
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>

        <div className="py-8">
          {!debouncedQ && (
            <p className="text-mute-ink text-sm">Start typing to search…</p>
          )}
          {debouncedQ && isFetching && !data && (
            <MangaGridSkeleton count={12} />
          )}
          {data?.results.length === 0 && !isFetching && (
            <div className="py-16 text-center">
              <p className="heading-2 font-display mb-2">No results</p>
              <p className="text-mute-ink">Try a different title or author name.</p>
            </div>
          )}
          {data?.results && data.results.length > 0 && (
            <MangaGrid manga={data.results} />
          )}
        </div>
      </div>
    </div>
  );
}
