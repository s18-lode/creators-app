"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

import { DialogOverlay } from "./dialog";

export const Sheet = DialogPrimitive.Root;

type SheetContentProps = {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
};

/** Right-hand panel, 500px on desktop and full width on phones. */
export function SheetContent({ title, description, className, children }: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay className="bg-ink/20" />
      <DialogPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-white shadow-panel focus:outline-none data-[state=open]:animate-slide-in-right sm:max-w-[500px] sm:rounded-l-2xl",
          className,
        )}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">
          {description ?? title}
        </DialogPrimitive.Description>
        {children}
        <DialogPrimitive.Close
          aria-label="Close"
          className="absolute top-7 right-7 rounded-md p-1 text-muted hover:bg-surface-muted hover:text-ink"
        >
          <XIcon className="size-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
