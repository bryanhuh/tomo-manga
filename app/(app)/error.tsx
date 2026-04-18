"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="tomo-container py-20 text-center">
      <p className="eyebrow mb-4 text-accent">Error</p>
      <h2 className="heading-2 font-display mb-3">Something went wrong</h2>
      <p className="text-mute-ink text-sm mb-8 max-w-sm mx-auto">
        {error.message || "An unexpected error occurred. Try refreshing or go back home."}
      </p>
      <div className="flex items-center justify-center gap-3">
        <button onClick={reset} className="btn-tomo-filled">
          Try again
        </button>
        <Link href="/" className="btn-tomo">
          Go home
        </Link>
      </div>
    </div>
  );
}
