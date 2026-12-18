"use client";

import { forwardRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogOverlay({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Overlay
      className={cn("fixed inset-0 z-50 bg-ink/45 data-[state=open]:animate-fade-in", className)}
    />
  );
}

const widths = {
  sm: "sm:max-w-[440px]",
  md: "sm:max-w-[560px]",
} as const;

type DialogContentProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  size?: keyof typeof widths;
  showClose?: boolean;
  overlayClassName?: string;
};

// Centered card on desktop, bottom sheet on phones so the actions stay reachable.
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { className, children, size = "md", showClose = true, overlayClassName, ...props },
  ref,
) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] w-full flex-col gap-[18px] overflow-y-auto rounded-t-modal bg-white p-5 shadow-modal focus:outline-none data-[state=open]:animate-pop-in",
          "sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-modal sm:p-7",
          widths[size],
          className,
        )}
        {...props}
      >
        {children}
        {showClose && (
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute top-6 right-6 rounded-md p-1 text-muted hover:bg-surface-muted hover:text-ink sm:top-7 sm:right-7"
          >
            <XIcon className="size-4" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

type DialogHeaderProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  titleClassName?: string;
};

export function DialogHeader({ title, description, className, titleClassName }: DialogHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-1 pr-8", className)}>
      <DialogPrimitive.Title className={cn("text-2xl font-semibold text-ink", titleClassName)}>
        {title}
      </DialogPrimitive.Title>
      <DialogPrimitive.Description className={cn("text-sm text-muted", !description && "sr-only")}>
        {description ?? title}
      </DialogPrimitive.Description>
    </div>
  );
}

export function DialogFooter({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end", className)}>
      {children}
    </div>
  );
}
