import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

import { Spinner } from "./spinner";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary:
          "bg-ink text-white hover:bg-ink/90 disabled:bg-button-disabled disabled:text-button-disabled-fg",
        secondary:
          "border border-line bg-white text-ink hover:bg-surface-muted disabled:text-subtle",
        danger: "bg-danger text-white hover:bg-danger/90 disabled:opacity-50",
        "danger-outline": "border border-danger bg-white text-danger hover:bg-danger/5",
        inverse: "bg-white text-ink hover:bg-white/90",
        brand: "bg-brand text-white hover:bg-brand/90 disabled:opacity-50",
        ghost: "text-ink hover:bg-surface-muted",
      },
      // Heights come from padding + line height, the same way the Figma
      // auto-layout frames are built (bordered buttons end up 2px taller).
      size: {
        sm: "rounded-btn px-3.5 py-2 text-sm [&_svg]:size-3.5",
        md: "rounded-btn px-[18px] py-[11px] text-base [&_svg]:size-4",
        lg: "h-12 rounded-lg px-6 text-lg leading-6 [&_svg]:size-5",
        icon: "size-[34px] rounded-lg [&_svg]:size-4",
      },
      pill: { true: "rounded-full" },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
    loadingText?: string;
  };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    pill,
    block,
    asChild = false,
    loading = false,
    loadingText,
    disabled,
    children,
    type,
    ...props
  },
  ref,
) {
  const classes = cn(buttonVariants({ variant, size, pill, block }), className);

  if (asChild) {
    return (
      <Slot ref={ref} className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  return (
    <button
      ref={ref}
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner className="size-3.5" />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
});

export { buttonVariants };
