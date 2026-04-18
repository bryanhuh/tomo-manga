import { create } from "zustand";
import { persist } from "zustand/middleware";

type Layout = "vertical" | "horizontal" | "double";
type Fit = "width" | "height" | "original";
type Direction = "ltr" | "rtl";

interface ReaderStore {
  layout: Layout;
  fit: Fit;
  direction: Direction;
  background: "black" | "white";
  setLayout: (l: Layout) => void;
  setFit: (f: Fit) => void;
  setDirection: (d: Direction) => void;
  setBackground: (b: "black" | "white") => void;
  toggleFit: () => void;
  toggleDirection: () => void;
}

export const useReaderStore = create<ReaderStore>()(
  persist(
    (set, get) => ({
      layout: "vertical",
      fit: "width",
      direction: "ltr",
      background: "black",
      setLayout: (layout) => set({ layout }),
      setFit: (fit) => set({ fit }),
      setDirection: (direction) => set({ direction }),
      setBackground: (background) => set({ background }),
      toggleFit: () => set({ fit: get().fit === "width" ? "height" : "width" }),
      toggleDirection: () => set({ direction: get().direction === "ltr" ? "rtl" : "ltr" }),
    }),
    { name: "tomo-reader-settings" }
  )
);
