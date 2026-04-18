"use client";

import { useEffect } from "react";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#fff", color: "#0A0A0A", padding: "80px 24px", textAlign: "center" }}>
        <p style={{ fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: "#E63946", marginBottom: 16 }}>Error</p>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>Something went wrong</h1>
        <p style={{ color: "#6B6B6B", marginBottom: 32 }}>{error.message || "An unexpected error occurred."}</p>
        <button
          onClick={reset}
          style={{ border: "1px solid #0A0A0A", padding: "10px 20px", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
