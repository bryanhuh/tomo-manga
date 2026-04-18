import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ReaderSettingsForm } from "@/components/ReaderSettingsForm";
import { SectionHeader } from "@/components/manga/SectionHeader";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="tomo-container py-10 max-w-2xl">
      <SectionHeader eyebrow="Your preferences" title="Settings" ruleBelow />
      <div className="mt-8">
        <ReaderSettingsForm />
      </div>
    </div>
  );
}
