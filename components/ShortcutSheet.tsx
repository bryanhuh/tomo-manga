"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const GROUPS = [
  {
    label: "Global",
    items: [
      { keys: ["⌘K"], desc: "Open command palette" },
      { keys: ["?"], desc: "Show keyboard shortcuts" },
      { keys: ["/"], desc: "Open search" },
    ],
  },
  {
    label: "Reader",
    items: [
      { keys: ["→", "Space"], desc: "Next page" },
      { keys: ["←"], desc: "Previous page" },
      { keys: ["F"], desc: "Toggle image fit" },
      { keys: ["D"], desc: "Toggle RTL/LTR direction" },
      { keys: ["B"], desc: "Bookmark current page" },
      { keys: ["Esc"], desc: "Exit reader" },
    ],
  },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ShortcutSheet({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "?") onClose();
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(10,10,10,0.5)" }}
      onClick={onClose}
    >
      <div
        className="bg-paper border border-ink w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink">
          <h2 className="font-display font-bold text-sm uppercase tracking-wider">Keyboard Shortcuts</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center hover:bg-mute transition-colors"
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="divide-y divide-mute">
          {GROUPS.map((group) => (
            <div key={group.label} className="px-5 py-4">
              <p className="eyebrow mb-3">{group.label}</p>
              <div className="space-y-2.5">
                {group.items.map((s) => (
                  <div key={s.desc} className="flex items-center justify-between gap-4">
                    <span className="text-sm">{s.desc}</span>
                    <div className="flex items-center gap-1 flex-none">
                      {s.keys.map((k) => (
                        <kbd
                          key={k}
                          className="text-[11px] border border-mute-ink px-1.5 py-0.5 font-mono leading-none"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-ink px-5 py-3 bg-mute">
          <p className="text-[11px] text-mute-ink">
            Press <kbd className="border border-mute-ink px-1 font-mono text-[10px]">?</kbd> to toggle
          </p>
        </div>
      </div>
    </div>
  );
}
