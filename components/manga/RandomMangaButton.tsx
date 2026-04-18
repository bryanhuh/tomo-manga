"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";

export function RandomMangaButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleClick() {
    setLoading(true);
    try {
      const res = await fetch("/api/manga/random");
      const data = await res.json();
      if (data.id) router.push(`/manga/${encodeURIComponent(data.id)}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="btn-tomo flex items-center gap-2 disabled:opacity-50"
    >
      <Shuffle size={14} />
      {loading ? "Finding…" : "Random"}
    </button>
  );
}
