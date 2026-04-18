import { create } from "zustand";
import { persist } from "zustand/middleware";

type Layout = "vertical" | "horizontal" | "double";
type Fit = "width" | "height" | "original";
type Direction = "ltr" | "rtl";
type Filter = "none" | "sepia" | "grayscale";
export type TapAction = "prev" | "next" | "menu" | "none";

export interface TapZones {
  left: TapAction;
  center: TapAction;
  right: TapAction;
}

interface ReaderStore {
  layout: Layout;
  fit: Fit;
  direction: Direction;
  background: "black" | "white";
  filter: Filter;
  brightness: number;
  pageGap: number;
  zoom: number;
  tapZones: TapZones;
  setLayout: (l: Layout) => void;
  setFit: (f: Fit) => void;
  setDirection: (d: Direction) => void;
  setBackground: (b: "black" | "white") => void;
  setFilter: (f: Filter) => void;
  setBrightness: (b: number) => void;
  setPageGap: (g: number) => void;
  setZoom: (z: number) => void;
  setTapZones: (zones: TapZones) => void;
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
      filter: "none",
      brightness: 1,
      pageGap: 0,
      zoom: 1,
      tapZones: { left: "prev", center: "menu", right: "next" },
      setLayout: (layout) => set({ layout }),
      setFit: (fit) => set({ fit }),
      setDirection: (direction) => set({ direction }),
      setBackground: (background) => set({ background }),
      setFilter: (filter) => set({ filter }),
      setBrightness: (brightness) => set({ brightness }),
      setPageGap: (pageGap) => set({ pageGap }),
      setZoom: (zoom) => set({ zoom }),
      setTapZones: (tapZones) => set({ tapZones }),
      toggleFit: () => set({ fit: get().fit === "width" ? "height" : "width" }),
      toggleDirection: () => set({ direction: get().direction === "ltr" ? "rtl" : "ltr" }),
    }),
    { name: "tomo-reader-settings" }
  )
);
