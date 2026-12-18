import { cva, type VariantProps } from "class-variance-authority";

import { cn, initials } from "@/lib/utils";

const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
  {
    variants: {
      size: {
        xs: "size-6 text-sm",
        sm: "size-8 text-xs",
        md: "size-10 text-md",
        lg: "size-[52px] text-2xl",
      },
      tone: {
        light: "bg-surface-muted text-ink-soft",
        dark: "bg-avatar-dark font-manrope text-xs text-white",
        onDark: "bg-chip-dark text-white",
      },
    },
    defaultVariants: { size: "xs", tone: "light" },
  },
);

type AvatarProps = VariantProps<typeof avatarVariants> & {
  name: string;
  src?: string;
  /** Show one initial (Bookings) or two (account menu). */
  letters?: 1 | 2;
  className?: string;
};

export function Avatar({ name, src, size, tone, letters = 1, className }: AvatarProps) {
  return (
    <span className={cn(avatarVariants({ size, tone }), className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL from the cropper
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initials(name).slice(0, letters) || "?"}</span>
      )}
      <span className="sr-only">{name}</span>
    </span>
  );
}
