"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";

import { cn } from "@/lib/utils";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

type ContentProps = { className?: string; align?: "start" | "end"; children: React.ReactNode };

export function DropdownMenuContent({ className, align = "end", children }: ContentProps) {
  return (
    <Menu.Portal>
      <Menu.Content
        align={align}
        sideOffset={6}
        collisionPadding={12}
        className={cn(
          "z-50 min-w-[186px] rounded-xl border border-line bg-white p-1 shadow-popover data-[state=open]:animate-pop-in",
          className,
        )}
      >
        {children}
      </Menu.Content>
    </Menu.Portal>
  );
}

type ItemProps = React.ComponentPropsWithoutRef<typeof Menu.Item> & { destructive?: boolean };

export function DropdownMenuItem({ className, destructive, ...props }: ItemProps) {
  return (
    <Menu.Item
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-[9px] text-sm font-medium text-ink-soft outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-surface-muted [&_svg]:size-4",
        destructive && "text-danger data-[highlighted]:bg-danger data-[highlighted]:text-white",
        className,
      )}
      {...props}
    />
  );
}
