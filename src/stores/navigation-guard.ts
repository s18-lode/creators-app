import { create } from "zustand";

// The App Router has no "before navigate" event, so links that can leave a
// page with unsaved edits use <GuardedLink>, which checks this blocker first.
type Blocker = (href: string) => boolean;

type NavigationGuardState = {
  blocker: Blocker | null;
  setBlocker: (blocker: Blocker | null) => void;
};

export const useNavigationGuard = create<NavigationGuardState>((set) => ({
  blocker: null,
  setBlocker: (blocker) => set({ blocker }),
}));
