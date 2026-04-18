"use client";

import { useReaderStore } from "@/lib/reader-store";

export function ReaderSettingsForm() {
  const { layout, fit, direction, background, setLayout, setFit, setDirection, setBackground } = useReaderStore();

  return (
    <div className="space-y-8">
      <Setting label="Reading layout">
        {(["vertical", "horizontal", "double"] as const).map((l) => (
          <SettingOption key={l} active={layout === l} onClick={() => setLayout(l)} label={l} />
        ))}
      </Setting>
      <Setting label="Image fit">
        {(["width", "height", "original"] as const).map((f) => (
          <SettingOption key={f} active={fit === f} onClick={() => setFit(f)} label={f} />
        ))}
      </Setting>
      <Setting label="Reading direction">
        {(["ltr", "rtl"] as const).map((d) => (
          <SettingOption key={d} active={direction === d} onClick={() => setDirection(d)} label={d.toUpperCase()} />
        ))}
      </Setting>
      <Setting label="Reader background">
        {(["black", "white"] as const).map((b) => (
          <SettingOption key={b} active={background === b} onClick={() => setBackground(b)} label={b} />
        ))}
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

function SettingOption({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={active ? "btn-tomo-filled capitalize" : "btn-tomo capitalize"}
    >
      {label}
    </button>
  );
}
