import { RegisterForm } from "@/components/auth/RegisterForm";
import Link from "next/link";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="border-t-4 border-ink pt-8 mb-8">
          <Link href="/" className="font-display font-bold text-[22px] tracking-tight block mb-6">
            Tomo
          </Link>
          <h1 className="heading-2 font-display">Create account</h1>
        </div>
        <RegisterForm />
        <p className="mt-6 text-sm text-mute-ink">
          Already have one?{" "}
          <Link href="/login" className="text-ink underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
