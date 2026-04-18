"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { Search, Settings, LogOut, Menu, X } from "lucide-react";
import { SearchOverlay } from "@/components/SearchOverlay";
import { CommandPalette } from "@/components/CommandPalette";
import { ShortcutSheet } from "@/components/ShortcutSheet";

export function Nav() {
  const { data: session } = useSession();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      const inInput = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === "?" && !inInput) {
        setShortcutsOpen((v) => !v);
      }
      if (e.key === "/" && !inInput) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  return (
    <>
      <header className="border-b border-ink sticky top-0 z-40 bg-paper">
        <div className="tomo-container h-14 flex items-center justify-between">
          <Link href="/" className="font-display font-bold text-[22px] tracking-tight">
            Tomo
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="eyebrow hover:text-ink transition-colors">Home</Link>
            {session && (
              <>
                <Link href="/library" className="eyebrow hover:text-ink transition-colors">Library</Link>
                <Link href="/history" className="eyebrow hover:text-ink transition-colors">History</Link>
                <Link href="/stats" className="eyebrow hover:text-ink transition-colors">Stats</Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden md:flex items-center gap-1.5 h-9 px-3 border border-mute text-mute-ink text-[11px] uppercase tracking-wider hover:border-ink hover:text-ink transition-colors"
              aria-label="Command palette"
            >
              <span>⌘K</span>
            </button>

            <button
              onClick={() => setSearchOpen(true)}
              className="w-9 h-9 flex items-center justify-center hover:bg-mute transition-colors"
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            {session ? (
              <div className="hidden md:flex items-center gap-1">
                <Link href="/settings" className="w-9 h-9 flex items-center justify-center hover:bg-mute transition-colors" aria-label="Settings">
                  <Settings size={18} />
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="w-9 h-9 flex items-center justify-center hover:bg-mute transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link href="/login" className="hidden md:block btn-tomo text-[11px]">
                Sign in
              </Link>
            )}

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden w-9 h-9 flex items-center justify-center hover:bg-mute transition-colors"
              aria-label="Menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-ink bg-paper">
            <div className="tomo-container py-4 flex flex-col gap-4">
              <Link href="/" onClick={() => setMenuOpen(false)} className="eyebrow">Home</Link>
              {session ? (
                <>
                  <Link href="/library" onClick={() => setMenuOpen(false)} className="eyebrow">Library</Link>
                  <Link href="/history" onClick={() => setMenuOpen(false)} className="eyebrow">History</Link>
                  <Link href="/stats" onClick={() => setMenuOpen(false)} className="eyebrow">Stats</Link>
                  <Link href="/settings" onClick={() => setMenuOpen(false)} className="eyebrow">Settings</Link>
                  <button onClick={() => signOut({ callbackUrl: "/" })} className="eyebrow text-left">Sign out</button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)} className="eyebrow">Sign in</Link>
              )}
            </div>
          </div>
        )}
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <ShortcutSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </>
  );
}
