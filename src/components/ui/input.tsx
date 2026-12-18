import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const inputVariants = cva(
  "w-full border border-line bg-white text-ink transition-colors placeholder:text-placeholder focus:border-ink focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted aria-[invalid=true]:border-[1.5px] aria-[invalid=true]:border-error",
  {
    variants: {
      size: {
        // dashboard fields
        md: "h-10 rounded-btn px-3 text-base",
        // auth + onboarding fields (56px tall in the designs)
        lg: "h-14 rounded-lg px-4 text-lg leading-6",
      },
    },
    defaultVariants: { size: "md" },
  },
);

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> &
  VariantProps<typeof inputVariants> & { invalid?: boolean };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, size, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
});

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full resize-none rounded-btn border border-line bg-white px-3.5 pt-3 pb-2.5 text-base leading-[21px] text-ink placeholder:text-placeholder focus:border-[1.5px] focus:border-ink focus:outline-none aria-[invalid=true]:border-error",
        className,
      )}
      {...props}
    />
  );
});
