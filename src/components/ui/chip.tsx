import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/** The small rounded labels used across Bookings ("Video · 30 min", "Respond in 22h"…). */
const chipVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-2xs font-medium whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      tone: {
        plain: "bg-white text-ink-soft",
        neutral: "bg-surface-muted text-ink-soft",
        warning: "bg-warning-soft text-warning",
        success: "bg-success-soft text-success",
        live: "bg-live-soft text-live",
        dark: "bg-chip-dark text-on-dark",
      },
      size: {
        sm: "",
        md: "px-2.5 py-1.5 text-xs [&_svg]:size-3",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

type ChipProps = React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof chipVariants>;

export function Chip({ className, tone, size, ...props }: ChipProps) {
  return <span className={cn(chipVariants({ tone, size }), className)} {...props} />;
}
