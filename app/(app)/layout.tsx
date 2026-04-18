import { Nav } from "@/components/Nav";
import { Toaster } from "@/components/ui/Toaster";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-ink mt-16">
        <div className="tomo-container py-6 flex items-center justify-between">
          <span className="font-display font-bold text-sm">Tomo</span>
          <span className="text-[11px] text-mute-ink uppercase tracking-wider">Personal reader</span>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}
