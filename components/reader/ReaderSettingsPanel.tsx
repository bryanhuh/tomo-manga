"use client";

import { X } from "lucide-react";
import { useReaderStore, type TapAction, type TapZones } from "@/lib/reader-store";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  isVertical: boolean;
}

export function ReaderSettingsPanel({ open, onClose, isVertical }: Props) {
  const {
    layout, fit, direction, background, filter, brightness, pageGap, zoom, tapZones,
    setLayout, setFit, setDirection, setBackground, setFilter, setBrightness, setPageGap, setZoom, setTapZones,
  } = useReaderStore();

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40"
          onClick={onClose}
          aria-hidden
        />
      )}

      {/* Panel */}
      <div
        className={cn(
          "fixed top-0 right-0 bottom-0 z-40 w-72 bg-[#111] text-white/90 flex flex-col transition-transform duration-200 ease-out overflow-y-auto",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <p className="text-[11px] uppercase tracking-widest font-medium opacity-60">Reader Settings</p>
          <button onClick={onClose} className="p-1 hover:opacity-70 transition-opacity">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 px-5 py-4 space-y-6">
          {/* Layout */}
          <Section label="Layout">
            {(
              [
                ["vertical", "Webtoon"],
                ["horizontal", "Paginated"],
                ["double", "Double Page"],
              ] as const
            ).map(([val, label]) => (
              <PanelBtn key={val} active={layout === val} onClick={() => setLayout(val)}>
                {label}
              </PanelBtn>
            ))}
          </Section>

          {/* Direction (only relevant in paginated / double) */}
          <Section label="Direction">
            <PanelBtn active={direction === "ltr"} onClick={() => setDirection("ltr")}>
              LTR →
            </PanelBtn>
            <PanelBtn active={direction === "rtl"} onClick={() => setDirection("rtl")}>
              ← RTL
            </PanelBtn>
          </Section>

          {/* Fit (not relevant in double mode) */}
          {layout !== "double" && (
            <Section label="Fit">
              {(["width", "height", "original"] as const).map((f) => (
                <PanelBtn key={f} active={fit === f} onClick={() => setFit(f)} className="capitalize">
                  {f}
                </PanelBtn>
              ))}
            </Section>
          )}

          {/* Filter */}
          <Section label="Filter">
            {(["none", "sepia", "grayscale"] as const).map((f) => (
              <PanelBtn key={f} active={filter === f} onClick={() => setFilter(f)} className="capitalize">
                {f}
              </PanelBtn>
            ))}
          </Section>

          {/* Brightness */}
          <Section label={`Brightness — ${brightness.toFixed(1)}`}>
            <input
              type="range"
              min={0.3}
              max={1.5}
              step={0.05}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full accent-white mt-1"
            />
            <div className="flex justify-between text-[10px] opacity-30 mt-1">
              <span>Dim</span>
              <span>Bright</span>
            </div>
          </Section>

          {/* Zoom */}
          <Section label={`Zoom — ${zoom.toFixed(2)}×`}>
            <input
              type="range"
              min={1}
              max={3}
              step={0.25}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-white mt-1"
            />
            <div className="flex justify-between text-[10px] opacity-30 mt-1">
              <span>1×</span>
              <span>3×</span>
            </div>
          </Section>

          {/* Page Gap — vertical only */}
          {isVertical && (
            <Section label={`Page Gap — ${pageGap}px`}>
              <input
                type="range"
                min={0}
                max={48}
                step={4}
                value={pageGap}
                onChange={(e) => setPageGap(Number(e.target.value))}
                className="w-full accent-white mt-1"
              />
              <div className="flex justify-between text-[10px] opacity-30 mt-1">
                <span>None</span>
                <span>48px</span>
              </div>
            </Section>
          )}

          {/* Background */}
          <Section label="Background">
            <PanelBtn active={background === "black"} onClick={() => setBackground("black")}>
              Black
            </PanelBtn>
            <PanelBtn active={background === "white"} onClick={() => setBackground("white")}>
              Paper
            </PanelBtn>
          </Section>

          {/* Tap Zones */}
          <Section label="Tap Zones">
            <div className="w-full space-y-2">
              {(["left", "center", "right"] as const).map((zone) => (
                <div key={zone} className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider opacity-50 w-14 capitalize">
                    {zone}
                  </span>
                  <select
                    value={tapZones[zone]}
                    onChange={(e) =>
                      setTapZones({ ...tapZones, [zone]: e.target.value as TapAction })
                    }
                    className="bg-white/10 text-white/90 text-xs px-2 py-1 border border-white/20 flex-1 ml-3"
                  >
                    <option value="prev">Previous page</option>
                    <option value="next">Next page</option>
                    <option value="menu">Show menu</option>
                    <option value="none">Do nothing</option>
                  </select>
                </div>
              ))}
            </div>
            {/* Visual tap zone preview */}
            <div className="w-full flex mt-3 h-10 border border-white/10 overflow-hidden text-[9px] uppercase tracking-wider">
              {(["left", "center", "right"] as const).map((zone) => (
                <div
                  key={zone}
                  className="flex-1 flex items-center justify-center border-r border-white/10 last:border-r-0 opacity-40"
                >
                  {tapZones[zone]}
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-widest opacity-40 mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function PanelBtn({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 text-[11px] uppercase tracking-wider border transition-colors",
        active
          ? "bg-white text-black border-white"
          : "border-white/20 text-white/50 hover:border-white/50 hover:text-white/80",
        className
      )}
    >
      {children}
    </button>
  );
}
