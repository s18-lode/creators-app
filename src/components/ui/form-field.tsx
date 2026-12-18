import { WarningIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

type FormFieldProps = {
  label?: React.ReactNode;
  htmlFor?: string;
  error?: string;
  hint?: React.ReactNode;
  /** Shown on the right of the label row, e.g. "Use Mobile Number". */
  action?: React.ReactNode;
  className?: string;
  labelClassName?: string;
  children: React.ReactNode;
};

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  action,
  className,
  labelClassName,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {(label || action) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label
              htmlFor={htmlFor}
              className={cn("text-sm font-semibold text-ink-soft", labelClassName)}
            >
              {label}
            </label>
          )}
          {action}
        </div>
      )}
      {children}
      {error ? (
        <FieldError id={htmlFor ? `${htmlFor}-error` : undefined}>{error}</FieldError>
      ) : (
        hint && <div className="text-xs text-muted">{hint}</div>
      )}
    </div>
  );
}

export function FieldError({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className={cn("flex items-start gap-1.5 text-xs text-error", className)}
    >
      <WarningIcon weight="fill" className="mt-px size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
