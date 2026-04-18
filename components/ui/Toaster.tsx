"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/lib/toast-store";

export function Toaster() {
  const { toasts, remove } = useToastStore();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex items-center justify-between gap-3 px-4 py-3 border text-sm font-medium pointer-events-auto",
            "animate-in slide-in-from-bottom-2 fade-in duration-200",
            t.type === "error" && "bg-accent text-paper border-accent",
            t.type === "success" && "bg-ink text-paper border-ink",
            t.type === "default" && "bg-paper text-ink border-ink"
          )}
        >
          <span>{t.message}</span>
          <button
            onClick={() => remove(t.id)}
            className="opacity-60 hover:opacity-100 transition-opacity flex-none"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
