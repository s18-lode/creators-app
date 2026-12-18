import { forwardRef } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> & {
  /** "filled" is the grey pill used in Booking rules; "outline" is the timezone picker. */
  variant?: "filled" | "outline";
  icon?: React.ReactNode;
};

// A styled native <select>: accessible out of the box and much nicer on phones
// than a custom listbox for these short option lists.
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, variant = "filled", icon, children, ...props },
  ref,
) {
  return (
    <span className={cn("relative inline-flex items-center", className)}>
      {icon && (
        <span className="pointer-events-none absolute left-3.5 text-muted [&_svg]:size-3.5">
          {icon}
        </span>
      )}
      <select
        ref={ref}
        className={cn(
          "w-full cursor-pointer appearance-none text-sm font-medium text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20",
          variant === "filled" && "rounded-lg bg-surface-warm py-[7px] pr-7 pl-2.5",
          variant === "outline" && "rounded-btn border border-line bg-white py-2.5 pr-8 pl-3.5",
          variant === "outline" && icon && "pl-9",
        )}
        {...props}
      >
        {children}
      </select>
      <CaretDownIcon
        aria-hidden
        className={cn(
          "pointer-events-none absolute text-ink-soft",
          variant === "filled" ? "right-2.5 size-[11px]" : "right-3.5 size-3",
        )}
      />
    </span>
  );
});
