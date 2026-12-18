"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

// Last-resort boundary so a render error shows a message instead of a blank page.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // TODO: send to Sentry (or similar) once there's a real backend.
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-semibold text-ink">Something went wrong</h1>
      <p className="text-base text-muted">
        Please try again. If it keeps happening, refresh the page.
      </p>
      <Button size="sm" className="mt-2" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
