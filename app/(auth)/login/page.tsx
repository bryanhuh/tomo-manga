import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="border-t-4 border-ink pt-8 mb-8">
          <Link href="/" className="font-display font-bold text-[22px] tracking-tight block mb-6">
            Tomo
          </Link>
          <h1 className="heading-2 font-display">Sign in</h1>
        </div>
        <Suspense><LoginForm /></Suspense>
        <p className="mt-6 text-sm text-mute-ink">
          No account?{" "}
          <Link href="/register" className="text-ink underline underline-offset-2">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
