"use client";

import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CaretRightIcon, CaretUpDownIcon, PaletteIcon, SignOutIcon } from "@phosphor-icons/react";

import { GuardedLink } from "@/components/guarded-link";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authApi } from "@/features/auth/api";
import { fullName, useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "@/lib/utils";

import { isActivePath, NAV_SECTIONS, type NavItem } from "../nav";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();
  const name = fullName(user) || "Creator";

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto bg-surface-muted px-5 py-6">
      <div className="flex items-center gap-2">
        <span className="size-6 rounded-md bg-ink" aria-hidden />
        <span className="text-lg leading-6 font-semibold text-ink-soft">Creators.app</span>
      </div>

      <div className="flex flex-col gap-2">
        <p className="pt-1 pb-1.5 text-xs text-[#6c6c77]">YOUR WEBSITE</p>
        <GuardedLink
          href="/onboarding/website"
          onClick={onNavigate}
          className="flex h-14 items-center gap-2.5 rounded-xl border border-line bg-white px-3 hover:border-line-strong"
        >
          <Avatar name={name} src={user?.avatarUrl} size="sm" tone="dark" letters={2} />
          <span className="min-w-0 flex-1 truncate font-manrope text-sm leading-[18px] font-medium text-ink-soft">
            creators.app/{user?.username ?? "…"}
          </span>
          <CaretRightIcon className="size-4 text-muted" aria-hidden />
        </GuardedLink>
      </div>

      <nav aria-label="Dashboard" className="flex flex-col gap-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="flex flex-col gap-0.5">
            <p className="pt-1 pb-1.5 pl-2.5 text-xs text-[#6c6c77]">{section.title}</p>
            {section.items.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                active={isActivePath(pathname, item.href)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      <AccountMenu
        name={name}
        email={user?.email ?? user?.phone ?? ""}
        avatarUrl={user?.avatarUrl}
      />
    </div>
  );
}

function SidebarLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const { icon: Icon } = item;
  return (
    <GuardedLink
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between gap-2.5 rounded-lg border px-2.5 py-[9px] text-lg leading-6 text-ink-soft transition-colors",
        active ? "border-line bg-white" : "border-transparent hover:bg-white/60",
      )}
    >
      <span className="flex items-center gap-2.5">
        <Icon className="size-4 text-muted" aria-hidden />
        {item.label}
      </span>
      {item.badge ? (
        <span className="flex size-[18px] items-center justify-center rounded-full bg-badge text-xs text-white">
          {item.badge}
          <span className="sr-only"> new</span>
        </span>
      ) : null}
    </GuardedLink>
  );
}

function AccountMenu({
  name,
  email,
  avatarUrl,
}: {
  name: string;
  email: string;
  avatarUrl?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  async function logOut() {
    await authApi.logout().catch(() => undefined);
    queryClient.clear();
    router.replace("/auth");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="mt-auto flex items-center gap-2.5 rounded-xl border border-line bg-white px-2.5 py-[9px] text-left hover:border-line-strong">
        <Avatar name={name} src={avatarUrl} size="sm" tone="dark" letters={2} />
        <span className="min-w-0 flex-1 font-manrope">
          <span className="block truncate text-base leading-[19px] font-semibold text-ink-soft">
            {name}
          </span>
          <span className="block truncate text-2xs leading-[15px] text-[#6c6c77]">{email}</span>
        </span>
        <CaretUpDownIcon className="size-4 text-muted" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuItem onSelect={() => router.push("/onboarding/website")}>
          <PaletteIcon /> Website look
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={logOut}>
          <SignOutIcon /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
