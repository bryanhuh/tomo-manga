"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Home, BookMarked, History, Settings, BarChart2, Search, ArrowRight, Loader2 } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { MangaResult } from "@/lib/consumet/types";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Library", href: "/library", icon: BookMarked },
  { label: "History", href: "/history", icon: History },
  { label: "Stats", href: "/stats", icon: BarChart2 },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Search", href: "/search", icon: Search },
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: Props) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setDebouncedQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  const { data, isFetching } = useQuery<{ results: MangaResult[] }>({
    queryKey: ["cmd-search", debouncedQ],
    queryFn: async () => {
      const res = await fetch(`/api/manga/search?q=${encodeURIComponent(debouncedQ)}`);
      return res.json();
    },
    enabled: debouncedQ.length >= 2,
  });

  const navItems = q
    ? NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()))
    : ([...NAV_ITEMS] as typeof NAV_ITEMS[number][]);

  const mangaItems = data?.results?.slice(0, 5) ?? [];
  const totalItems = navItems.length + mangaItems.length;

  const go = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [router, onClose]
  );

  useEffect(() => {
    setActive(0);
  }, [debouncedQ]);

  useEffect(() => {
    if (!open) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, totalItems - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (active < navItems.length) {
          go(navItems[active].href);
        } else {
          const m = mangaItems[active - navItems.length];
          if (m) go(`/manga/${encodeURIComponent(m.id)}`);
        }
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [open, active, navItems, mangaItems, totalItems, go, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      style={{ background: "rgba(10,10,10,0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-paper border border-ink overflow-hidden mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 border-b border-ink h-12">
          <Search size={14} className="text-mute-ink flex-none" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search manga or go to…"
            className="flex-1 text-sm bg-transparent outline-none placeholder:text-mute-ink"
          />
          {isFetching && <Loader2 size={13} className="animate-spin text-mute-ink flex-none" />}
          <kbd className="text-[10px] border border-mute-ink px-1 font-mono text-mute-ink">esc</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto">
          {navItems.length > 0 && (
            <div>
              <p className="eyebrow px-4 py-2 bg-mute">Navigate</p>
              {navItems.map((item, i) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(item.href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors",
                      active === i ? "bg-ink text-paper" : "hover:bg-mute"
                    )}
                  >
                    <Icon size={14} className="flex-none opacity-60" />
                    <span className="flex-1">{item.label}</span>
                    <ArrowRight size={12} className="opacity-40" />
                  </button>
                );
              })}
            </div>
          )}

          {mangaItems.length > 0 && (
            <div>
              <p className="eyebrow px-4 py-2 bg-mute">Manga</p>
              {mangaItems.map((m, i) => {
                const idx = navItems.length + i;
                return (
                  <button
                    key={m.id}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => go(`/manga/${encodeURIComponent(m.id)}`)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                      active === idx ? "bg-ink text-paper" : "hover:bg-mute"
                    )}
                  >
                    <div className="relative w-8 h-12 flex-none overflow-hidden bg-mute">
                      {m.image && (
                        <Image src={m.image} alt={m.title} fill className="object-cover" sizes="32px" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{m.title}</p>
                      {m.authors?.[0] && (
                        <p className={cn("text-[11px] truncate", active === idx ? "opacity-70" : "text-mute-ink")}>
                          {m.authors[0]}
                        </p>
                      )}
                    </div>
                    <ArrowRight size={12} className="flex-none opacity-40" />
                  </button>
                );
              })}
            </div>
          )}

          {debouncedQ.length >= 2 && !isFetching && mangaItems.length === 0 && navItems.length === 0 && (
            <p className="px-4 py-10 text-center text-mute-ink text-sm">
              No results for &ldquo;{debouncedQ}&rdquo;
            </p>
          )}
        </div>

        {/* Footer hints */}
        <div className="border-t border-ink px-4 py-2 flex items-center gap-4 text-[10px] text-mute-ink uppercase tracking-wider bg-mute">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
