"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      offset={32}
      gap={8}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-2.5 rounded-btn bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-float sm:w-auto sm:max-w-md",
          success: "bg-success",
          error: "bg-danger",
          title: "flex-1",
          description: "text-xs font-normal text-white/80",
          actionButton: "ml-2 shrink-0 font-bold text-white hover:underline",
          icon: "size-4 shrink-0 [&_svg]:size-4",
        },
      }}
    />
  );
}
