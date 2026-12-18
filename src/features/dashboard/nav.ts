// SSR entry: this module is also read by the server-rendered "coming soon" page.
import {
  BookOpenIcon,
  CalendarIcon,
  ChartBarIcon,
  ChatCircleDotsIcon,
  HandshakeIcon,
  HouseIcon,
  ImagesIcon,
  LightningIcon,
  WalletIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";

export type NavItem = { label: string; href: string; icon: Icon; badge?: number };
export type NavSection = { title: string; items: NavItem[] };

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", href: "/dashboard", icon: HouseIcon },
      { label: "Bookings", href: "/dashboard/bookings", icon: CalendarIcon },
      { label: "Messages", href: "/dashboard/messages", icon: ChatCircleDotsIcon },
      { label: "Analytics", href: "/dashboard/analytics", icon: ChartBarIcon },
    ],
  },
  {
    title: "MAIN",
    items: [
      { label: "Brands & Work", href: "/dashboard/brands", icon: HandshakeIcon, badge: 3 },
      { label: "DM Automation", href: "/dashboard/dm-automation", icon: LightningIcon },
      { label: "Scheduling Posts", href: "/dashboard/scheduling", icon: ImagesIcon },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Wallet & Earnings", href: "/dashboard/wallet", icon: WalletIcon },
      { label: "Learn & Earn", href: "/dashboard/learn", icon: BookOpenIcon },
    ],
  },
];

/** Sections that exist in the sidebar but aren't part of this assignment. */
export const COMING_SOON_SECTIONS = new Map(
  NAV_SECTIONS.flatMap((section) => section.items)
    .filter((item) => item.href !== "/dashboard" && item.href !== "/dashboard/bookings")
    .map((item) => [item.href.split("/").pop()!, item.label]),
);

export function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
