"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast-store";

interface Props {
  mangaId: string;
  title: string;
  coverUrl?: string;
  totalChapters?: number;
  initialInLibrary: boolean;
}

export function AddToLibraryButton({ mangaId, title, coverUrl, totalChapters, initialInLibrary }: Props) {
  const [inLibrary, setInLibrary] = useState(initialInLibrary);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      if (inLibrary) {
        await fetch("/api/library", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mangaId }),
        });
        setInLibrary(false);
        toast("Removed from library");
      } else {
        await fetch("/api/library", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mangaId, title, coverUrl, totalChapters }),
        });
        setInLibrary(true);
        toast("Added to library", "success");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={cn(
        "btn-tomo flex items-center justify-center gap-2 w-full",
        inLibrary && "bg-ink text-paper"
      )}
    >
      {inLibrary ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
      {inLibrary ? "In library" : "Add to library"}
    </button>
  );
}
