"use client";

import { useEffect } from "react";

import { useNavigationGuard } from "@/stores/navigation-guard";

/**
 * While `isDirty`, asks before the user leaves: in-app links call `onBlockedNavigation`
 * (so the page can show its own modal) and closing/reloading the tab shows the browser prompt.
 */
export function useUnsavedChanges(isDirty: boolean, onBlockedNavigation: (href: string) => void) {
  const setBlocker = useNavigationGuard((state) => state.setBlocker);

  useEffect(() => {
    if (!isDirty) return;
    setBlocker((href) => {
      onBlockedNavigation(href);
      return true;
    });
    return () => setBlocker(null);
  }, [isDirty, onBlockedNavigation, setBlocker]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);
}
