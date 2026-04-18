"use client";

import { useThemeStore, THEMES } from "@/lib/theme-store";
import { cn } from "@/lib/utils";

const SWATCHES: Record<string, string> = {
  paper: "#FFFFFF",
  ink: "#111111",
  sepia: "#F4ECD8",
  oled: "#000000",
};

export function ThemeSelector() {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="flex flex-wrap gap-3">
      {THEMES.map((t) => (
        <button
          key={t.value}
          onClick={() => setTheme(t.value)}
          className={cn(
            "flex items-center gap-2.5 px-4 py-2.5 border text-[12px] font-medium uppercase tracking-[0.08em] transition-colors",
            theme === t.value
              ? "bg-ink text-paper border-ink"
              : "border-ink text-mute-ink hover:text-ink"
          )}
        >
          <span
            className="w-3 h-3 border border-mute-ink flex-none"
            style={{ background: SWATCHES[t.value] }}
          />
          {t.label}
        </button>
      ))}
    </div>
  );
}
