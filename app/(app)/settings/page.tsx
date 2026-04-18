import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ReaderSettingsForm } from "@/components/ReaderSettingsForm";
import { ThemeSelector } from "@/components/ThemeSelector";
import { SectionHeader } from "@/components/manga/SectionHeader";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="tomo-container py-10 max-w-2xl">
      <SectionHeader eyebrow="Your preferences" title="Settings" ruleBelow />
      <div className="mt-8 space-y-0">
        <div className="border-t border-ink pt-5 pb-8">
          <p className="eyebrow mb-4">App theme</p>
          <ThemeSelector />
        </div>
        <ReaderSettingsForm />
      </div>
    </div>
  );
}
