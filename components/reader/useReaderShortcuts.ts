import { useEffect } from "react";

interface Options {
  onNext: () => void;
  onPrev: () => void;
  onToggleFit: () => void;
  onToggleDirection: () => void;
  onBookmark: () => void;
  onExit: () => void;
}

export function useReaderShortcuts({ onNext, onPrev, onToggleFit, onToggleDirection, onBookmark, onExit }: Options) {
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      switch (e.key) {
        case "ArrowRight": case "ArrowDown": case " ": e.preventDefault(); onNext(); break;
        case "ArrowLeft": case "ArrowUp": e.preventDefault(); onPrev(); break;
        case "f": case "F": onToggleFit(); break;
        case "d": case "D": onToggleDirection(); break;
        case "b": case "B": onBookmark(); break;
        case "Escape": onExit(); break;
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [onNext, onPrev, onToggleFit, onToggleDirection, onBookmark, onExit]);
}
