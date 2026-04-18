"use client";

import { useState, useTransition, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Trash2, Tag, Download, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LibraryItem {
  mangaId: string;
  title: string;
  coverUrl: string | null;
  status: string | null;
  totalChapters: number | null;
  addedAt: Date | null;
  chaptersRead: number;
}

const STATUS_LABELS: Record<string, string> = {
  reading: "Reading",
  completed: "Completed",
  on_hold: "On Hold",
  dropped: "Dropped",
  plan_to_read: "Plan to Read",
};

const STATUS_DOT: Record<string, string> = {
  reading: "bg-green-400",
  completed: "bg-blue-400",
  on_hold: "bg-amber-400",
  dropped: "bg-red-400",
  plan_to_read: "bg-zinc-400",
};

interface Props {
  items: LibraryItem[];
}

export function LibraryGrid({ items }: Props) {
  const router = useRouter();
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function toggleSelect(mangaId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(mangaId)) next.delete(mangaId);
      else next.add(mangaId);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selected.size === items.length) setSelected(new Set());
    else setSelected(new Set(items.map((i) => i.mangaId)));
  }

  function exitSelect() {
    setSelecting(false);
    setSelected(new Set());
  }

  async function bulkSetStatus(status: string) {
    if (selected.size === 0) return;
    await fetch("/api/library", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mangaIds: Array.from(selected), status }),
    });
    startTransition(() => { router.refresh(); });
    exitSelect();
  }

  async function bulkDelete() {
    if (selected.size === 0) return;
    if (!confirm(`Remove ${selected.size} series from library?`)) return;
    await fetch("/api/library", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mangaIds: Array.from(selected) }),
    });
    startTransition(() => { router.refresh(); });
    exitSelect();
  }

  function handleExport(format: "json" | "csv") {
    window.open(`/api/library/export?format=${format}`, "_blank");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const isCSV = file.name.endsWith(".csv");
    const text = await file.text();
    const contentType = isCSV ? "text/csv" : "application/json";

    const res = await fetch("/api/library/import", {
      method: "POST",
      headers: { "Content-Type": contentType },
      body: text,
    });
    const data = await res.json();
    alert(`Imported ${data.imported} series.`);
    startTransition(() => { router.refresh(); });

    // Reset input so the same file can be re-selected
    e.target.value = "";
  }

  const allSelected = selected.size === items.length && items.length > 0;

  return (
    <div className={cn(isPending && "opacity-60 pointer-events-none")}>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {selecting ? (
            <>
              <button
                onClick={toggleSelectAll}
                className={cn("btn-tomo text-xs py-1.5 px-3", allSelected && "bg-ink text-paper")}
              >
                {allSelected ? "Deselect all" : "Select all"}
              </button>
              <button onClick={exitSelect} className="btn-tomo text-xs py-1.5 px-3">
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setSelecting(true)}
              className="btn-tomo text-xs py-1.5 px-3"
            >
              Select
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport("json")}
            className="btn-tomo text-xs py-1.5 px-3 flex items-center gap-1.5"
            title="Export JSON"
          >
            <Download size={12} />
            JSON
          </button>
          <button
            onClick={() => handleExport("csv")}
            className="btn-tomo text-xs py-1.5 px-3 flex items-center gap-1.5"
            title="Export CSV"
          >
            <Download size={12} />
            CSV
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-tomo text-xs py-1.5 px-3 flex items-center gap-1.5"
            title="Import JSON or CSV"
          >
            <Upload size={12} />
            Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,.csv"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
      </div>

      {/* Bulk action bar */}
      {selecting && selected.size > 0 && (
        <div className="mb-4 flex items-center gap-2 flex-wrap border border-ink p-3 bg-mute">
          <span className="eyebrow mr-2">{selected.size} selected</span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {Object.entries(STATUS_LABELS).map(([val, label]) => (
              <button
                key={val}
                onClick={() => bulkSetStatus(val)}
                className="flex items-center gap-1 btn-tomo text-xs py-1 px-2"
              >
                <Tag size={11} />
                {label}
              </button>
            ))}
            <button
              onClick={bulkDelete}
              className="flex items-center gap-1 btn-tomo text-xs py-1 px-2 border-accent text-accent hover:bg-accent hover:text-paper"
            >
              <Trash2 size={11} />
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-mute-ink">No series in this collection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-8">
          {items.map((item) => (
            <LibraryTile
              key={item.mangaId}
              item={item}
              selecting={selecting}
              isSelected={selected.has(item.mangaId)}
              onToggle={() => toggleSelect(item.mangaId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LibraryTile({
  item,
  selecting,
  isSelected,
  onToggle,
}: {
  item: LibraryItem;
  selecting: boolean;
  isSelected: boolean;
  onToggle: () => void;
}) {
  const hasUnread =
    item.totalChapters !== null &&
    item.totalChapters > 0 &&
    item.chaptersRead < item.totalChapters;
  const unreadCount = hasUnread ? item.totalChapters! - item.chaptersRead : 0;
  const statusDot = STATUS_DOT[item.status ?? "reading"] ?? "bg-zinc-400";

  const inner = (
    <>
      <div className="relative aspect-[2/3] overflow-hidden bg-mute">
        {item.coverUrl ? (
          <Image
            src={item.coverUrl}
            alt={item.title}
            fill
            className={cn(
              "object-cover transition-transform duration-300",
              !selecting && "group-hover:scale-105"
            )}
            sizes="(max-width: 640px) 50vw, 16vw"
          />
        ) : (
          <div className="w-full h-full bg-mute" />
        )}

        {/* Selection overlay */}
        {selecting && (
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center transition-colors",
              isSelected ? "bg-ink/70" : "bg-black/10 hover:bg-black/20"
            )}
          >
            {isSelected && <Check size={32} strokeWidth={2.5} className="text-paper" />}
          </div>
        )}

        {/* Unread badge */}
        {hasUnread && !selecting && (
          <div className="absolute top-1.5 right-1.5 bg-accent text-paper text-[10px] font-medium px-1.5 py-0.5 leading-none">
            {unreadCount}
          </div>
        )}
      </div>

      <div className="mt-2 space-y-1">
        <p className="text-[13px] font-medium leading-[18px] line-clamp-2">{item.title}</p>
        <div className="flex items-center gap-1.5">
          <span className={cn("inline-block w-1.5 h-1.5 rounded-full flex-shrink-0", statusDot)} />
          <span className="text-[11px] text-mute-ink">
            {STATUS_LABELS[item.status ?? "reading"] ?? item.status}
          </span>
        </div>
      </div>
    </>
  );

  if (selecting) {
    return (
      <button onClick={onToggle} className="group block text-left w-full">
        {inner}
      </button>
    );
  }

  return (
    <Link href={`/manga/${encodeURIComponent(item.mangaId)}`} className="group block">
      {inner}
    </Link>
  );
}
