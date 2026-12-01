"use client";

import { useEffect } from "react";
import { activeTheme } from "@/lib/theme";

// Only fires if the root layout itself throws (very rare — the layout is
// just header/footer chrome) — a normal error.tsx can't catch that,
// since the layout wraps error.tsx too. Has to render its own complete
// <html>/<body> since it replaces the root layout entirely; deliberately
// plain (no fonts/site chrome to depend on) since whatever broke the
// layout might break those too.
export default function GlobalError({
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
      <body
        style={{
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "2rem",
          textAlign: "center",
          background: activeTheme.background,
          color: activeTheme.ink,
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ fontSize: "1.5rem" }}>Something went wrong</h1>
        <p style={{ color: activeTheme.inkMuted }}>That&apos;s on us, not you — give it another try.</p>
        <button
          type="button"
          onClick={reset}
          style={{
            borderRadius: "9999px",
            background: activeTheme.accent,
            color: activeTheme.onAccent,
            padding: "0.625rem 1.5rem",
            border: "none",
            cursor: "pointer",
          }}
        >
          Try Again
        </button>
      </body>
    </html>
  );
}
