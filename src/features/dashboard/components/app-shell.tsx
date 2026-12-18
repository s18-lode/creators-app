"use client";

import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ListIcon, XIcon } from "@phosphor-icons/react";

import { CallNotification } from "@/features/bookings/components/call-notification";

import { DemoControls } from "./demo-controls";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[266px] lg:block">
        <Sidebar />
      </aside>

      {/* Below lg the sidebar becomes a slide-in menu */}
      <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
          <DialogPrimitive.Trigger
            aria-label="Open menu"
            className="-ml-1 rounded-md p-1.5 hover:bg-surface-muted"
          >
            <ListIcon className="size-5" />
          </DialogPrimitive.Trigger>
          <span className="flex items-center gap-2 text-lg font-semibold text-ink-soft">
            <span className="size-5 rounded-md bg-ink" aria-hidden />
            Creators.app
          </span>
        </header>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-ink/30 data-[state=open]:animate-fade-in lg:hidden" />
          <DialogPrimitive.Content className="fixed inset-y-0 left-0 z-50 w-[266px] max-w-[85vw] shadow-panel focus:outline-none lg:hidden">
            <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Dashboard navigation
            </DialogPrimitive.Description>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
            <DialogPrimitive.Close
              aria-label="Close menu"
              className="absolute top-6 right-4 rounded-md p-1 text-muted hover:bg-white"
            >
              <XIcon className="size-4" />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <main className="lg:pl-[266px]">{children}</main>

      <CallNotification />
      <DemoControls />
    </div>
  );
}
