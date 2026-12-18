"use client";

import Link from "next/link";

import { useNavigationGuard } from "@/stores/navigation-guard";

type GuardedLinkProps = React.ComponentProps<typeof Link> & { href: string };

export function GuardedLink({ href, onClick, ...props }: GuardedLinkProps) {
  const blocker = useNavigationGuard((state) => state.blocker);

  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
        if (!event.defaultPrevented && !opensNewTab && blocker?.(href)) event.preventDefault();
      }}
      {...props}
    />
  );
}
