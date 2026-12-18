import Link from "next/link";
import { CaretRightIcon, SparkleIcon } from "@phosphor-icons/react";

export function AiAgentBanner() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
      <SparkleIcon className="size-4 shrink-0 text-ink" aria-hidden />
      <p className="min-w-0 flex-1 text-sm font-medium text-ink">
        Your AI agent spoke with 2 brands — Zomato and Lenskart
      </p>
      <Link
        href="/dashboard/brands"
        className="flex shrink-0 items-center gap-1 text-sm font-semibold text-ink hover:underline"
      >
        View all <CaretRightIcon className="size-3" aria-hidden />
      </Link>
    </div>
  );
}
