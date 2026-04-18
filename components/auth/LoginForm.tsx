"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="eyebrow block mb-1.5">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border border-ink px-3 py-2.5 text-sm bg-paper outline-none focus:ring-1 ring-ink"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label className="eyebrow block mb-1.5">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border border-ink px-3 py-2.5 text-sm bg-paper outline-none focus:ring-1 ring-ink"
          placeholder="••••••••"
        />
      </div>
      {error && <p className="text-accent text-sm">{error}</p>}
      <button type="submit" disabled={loading} className="btn-tomo-filled w-full flex items-center justify-center gap-2">
        {loading && <Loader2 size={14} className="animate-spin" />}
        Sign in
      </button>
      <div className="relative flex items-center gap-3">
        <div className="flex-1 border-t border-mute" />
        <span className="text-[11px] text-mute-ink">or</span>
        <div className="flex-1 border-t border-mute" />
      </div>
      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl })}
        className="btn-tomo w-full"
      >
        Continue with Google
      </button>
    </form>
  );
}
