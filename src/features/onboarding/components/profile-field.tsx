import { WarningIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

// The profile screen uses Inter with slightly different label/helper sizes
// from the rest of the app, so it gets its own small field wrapper.

type ProfileFieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  helper?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export function ProfileField({
  label,
  htmlFor,
  error,
  helper,
  className,
  children,
}: ProfileFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm leading-4 font-medium text-muted">
        {label}
      </label>
      {children}
      {error && <ProfileFieldError>{error}</ProfileFieldError>}
      {helper}
    </div>
  );
}

export function ProfileFieldError({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <p
      role="alert"
      className={cn("flex items-center gap-1.5 text-xs leading-[15px] text-error", className)}
    >
      <WarningIcon weight="fill" className="size-3.5 shrink-0" aria-hidden />
      {children}
    </p>
  );
}
