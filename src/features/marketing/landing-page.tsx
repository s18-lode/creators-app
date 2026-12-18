import Link from "next/link";

import { cn } from "@/lib/utils";

const NAV_LINKS = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

/**
 * The lo-fi placeholder landing page from the designs. Only the sign-in and
 * sign-up entry points are real. `asBackdrop` renders it behind the auth card.
 */
export function LandingPage({ asBackdrop = false }: { asBackdrop?: boolean }) {
  return (
    <div
      className={cn(
        "min-h-dvh bg-[#fafafa] font-inter",
        asBackdrop && "pointer-events-none select-none",
      )}
      aria-hidden={asBackdrop || undefined}
      inert={asBackdrop || undefined}
    >
      <header className="flex items-center justify-between gap-4 bg-[#f5f5f5] px-6 py-4">
        <span className="h-6 w-[110px] bg-[#bfbfbf]" aria-label="Creators.app" />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-8 text-sm text-[#737373]">
            {NAV_LINKS.map((label) => (
              <li key={label}>
                <a href="#">{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-6 text-sm">
          <Link href="/auth" className="text-[#000100] hover:underline">
            Sign In
          </Link>
          <Link href="/auth" className="rounded bg-[#1e1e1e] px-4 py-2 text-white hover:bg-black">
            Sign up as a Creator
          </Link>
        </div>
      </header>

      <main className="flex flex-col items-center gap-5 px-6 py-24 text-center">
        <p className="text-xs tracking-[0.1em] text-[#8c8c8c] uppercase">
          Placeholder eyebrow text
        </p>
        <h1 className="max-w-[760px] text-[32px] leading-tight font-bold text-[#333] sm:text-[48px] sm:leading-[58px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="max-w-[560px] text-xl leading-[22px] text-[#737373]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real
          messaging until content is finalized.
        </p>
        <div className="flex gap-3 text-sm">
          <Link href="/auth" className="rounded bg-[#4d4d4d] px-6 py-3 text-white hover:bg-[#333]">
            Get Started
          </Link>
          <a href="#" className="rounded border border-[#b3b3b3] px-6 py-3 text-[#4d4d4d]">
            Learn More
          </a>
        </div>
        <div className="mt-5 flex aspect-[1000/460] w-full max-w-[1000px] items-center justify-center bg-[#d9d9d9] text-sm text-[#8c8c8c] uppercase">
          Image placeholder
        </div>
      </main>
    </div>
  );
}
