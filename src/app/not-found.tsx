import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-xs font-semibold tracking-[2px] text-subtle">404</p>
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <p className="text-base text-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <Button asChild size="sm" className="mt-2">
        <Link href="/">Go home</Link>
      </Button>
    </main>
  );
}
