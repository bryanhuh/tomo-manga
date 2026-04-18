"use client";

import { useReaderStore, type TapAction } from "@/lib/reader-store";
import { cn } from "@/lib/utils";

export function ReaderSettingsForm() {
  const {
    layout, fit, direction, background, filter, brightness, pageGap, zoom, tapZones,
    setLayout, setFit, setDirection, setBackground, setFilter, setBrightness, setPageGap, setZoom, setTapZones,
  } = useReaderStore();

  const isVertical = layout === "vertical";

  return (
    <div className="space-y-8">
      <Setting label="Reading layout">
        {(
          [
            ["vertical", "Webtoon"],
            ["horizontal", "Paginated"],
            ["double", "Double Page"],
          ] as const
        ).map(([val, label]) => (
          <Opt key={val} active={layout === val} onClick={() => setLayout(val)} label={label} />
        ))}
      </Setting>

      <Setting label="Reading direction">
        <Opt active={direction === "ltr"} onClick={() => setDirection("ltr")} label="LTR →" />
        <Opt active={direction === "rtl"} onClick={() => setDirection("rtl")} label="← RTL" />
      </Setting>

      {layout !== "double" && (
        <Setting label="Image fit">
          {(["width", "height", "original"] as const).map((f) => (
            <Opt key={f} active={fit === f} onClick={() => setFit(f)} label={f} />
          ))}
        </Setting>
      )}

      <Setting label="Filter">
        {(["none", "sepia", "grayscale"] as const).map((f) => (
          <Opt key={f} active={filter === f} onClick={() => setFilter(f)} label={f} />
        ))}
      </Setting>

      <Setting label={`Brightness — ${brightness.toFixed(1)}`}>
        <input
          type="range"
          min={0.3}
          max={1.5}
          step={0.05}
          value={brightness}
          onChange={(e) => setBrightness(Number(e.target.value))}
          className="w-full max-w-xs accent-ink"
        />
      </Setting>

      <Setting label={`Zoom — ${zoom.toFixed(2)}×`}>
        <input
          type="range"
          min={1}
          max={3}
          step={0.25}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full max-w-xs accent-ink"
        />
      </Setting>

      {isVertical && (
        <Setting label={`Page gap — ${pageGap}px`}>
          <input
            type="range"
            min={0}
            max={48}
            step={4}
            value={pageGap}
            onChange={(e) => setPageGap(Number(e.target.value))}
            className="w-full max-w-xs accent-ink"
          />
        </Setting>
      )}

      <Setting label="Reader background">
        <Opt active={background === "black"} onClick={() => setBackground("black")} label="Black" />
        <Opt active={background === "white"} onClick={() => setBackground("white")} label="Paper" />
      </Setting>

      <Setting label="Tap zones">
        <div className="w-full space-y-3">
          {(["left", "center", "right"] as const).map((zone) => (
            <div key={zone} className="flex items-center gap-4">
              <span className="eyebrow w-14 capitalize">{zone}</span>
              <select
                value={tapZones[zone]}
                onChange={(e) =>
                  setTapZones({ ...tapZones, [zone]: e.target.value as TapAction })
                }
                className={cn(
                  "border border-ink bg-paper text-ink text-sm px-3 py-2 focus:outline-none",
                  "hover:bg-ink hover:text-paper transition-colors"
                )}
              >
                <option value="prev">Previous page</option>
                <option value="next">Next page</option>
                <option value="menu">Show menu</option>
                <option value="none">Do nothing</option>
              </select>
            </div>
          ))}
          {/* Preview */}
          <div className="flex border border-ink overflow-hidden mt-2">
            {(["left", "center", "right"] as const).map((zone) => (
              <div
                key={zone}
                className="flex-1 py-3 text-center text-[10px] uppercase tracking-wider text-mute-ink border-r border-ink last:border-r-0 capitalize"
              >
                {tapZones[zone]}
              </div>
            ))}
          </div>
        </div>
      </Setting>
    </div>
  );
}

function Setting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-ink pt-5">
      <p className="eyebrow mb-4">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Opt({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={active ? "btn-tomo-filled capitalize" : "btn-tomo capitalize"}
    >
      {label}
    </button>
  );
}
