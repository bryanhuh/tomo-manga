import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "paper" | "ink" | "sepia" | "oled";

export const THEMES: { value: Theme; label: string }[] = [
  { value: "paper", label: "Paper" },
  { value: "ink", label: "Ink (Dark)" },
  { value: "sepia", label: "Sepia" },
  { value: "oled", label: "OLED Black" },
];

interface ThemeStore {
  theme: Theme;
  setTheme: (t: Theme) => void;
}

function applyTheme(t: Theme) {
  if (typeof document === "undefined") return;
  if (t === "paper") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", t);
  }
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: "paper",
      setTheme(t) {
        set({ theme: t });
        applyTheme(t);
      },
    }),
    { name: "tomo-theme" }
  )
);
