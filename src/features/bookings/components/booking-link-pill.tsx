"use client";

import { ArrowUpRightIcon, CheckIcon, GlobeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

/** Floating "Your booking page" pill in the bottom-right corner. */
export function BookingLinkPill({ link }: { link: string }) {
  const { copied, copy } = useCopyToClipboard();
  const url = `https://${link}`;

  return (
    <div className="fixed right-4 bottom-4 z-30 flex items-center gap-2.5 rounded-full border border-line bg-white py-2 pr-2 pl-4 shadow-float sm:right-6 sm:bottom-6">
      <GlobeIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
      <span className="hidden flex-col sm:flex">
        <span className="text-2xs font-medium text-muted">Your booking page</span>
        <span className="text-sm font-semibold text-ink">{link}</span>
      </span>
      <Button variant="secondary" size="sm" pill onClick={() => copy(url)}>
        {copied && <CheckIcon weight="bold" />}
        {copied ? "Copied" : "Copy"}
      </Button>
      <Button asChild size="sm" pill>
        <a href={url} target="_blank" rel="noreferrer">
          <ArrowUpRightIcon /> Open
        </a>
      </Button>
    </div>
  );
}
