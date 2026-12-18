"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FlaskIcon } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { api, getErrorMessage } from "@/lib/api-client";
import { clearSession } from "@/lib/storage";

import { DISMISSED_ALERTS_KEY } from "@/features/bookings/components/call-notification";

const ENABLED =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_TOOLS === "true";

const NEXT_CALL_PRESETS = [
  { label: "Next call in 2h 15m", minutes: 135 },
  { label: "Next call in 8 min", minutes: 8 },
  { label: "Next call already started", minutes: -2 },
];

/**
 * Dev-only shortcuts so reviewers can see time-based states (join window,
 * live call) without waiting, and reset the mock data.
 */
export function DemoControls() {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<string | null>(null);

  if (!ENABLED) return null;

  async function run(id: string, body: Record<string, unknown>, message: string) {
    setPending(id);
    try {
      await api("/api/demo", { method: "POST", body });
      clearSession(DISMISSED_ALERTS_KEY);
      await queryClient.invalidateQueries();
      toast(message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPending(null);
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="fixed top-3.5 right-4 z-40 flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium shadow-float hover:bg-surface-muted lg:top-auto lg:right-auto lg:bottom-4 lg:left-[282px]"
        >
          <FlaskIcon className="size-3.5" />
          Demo
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" className="w-64">
        <p className="text-base font-semibold">Demo controls</p>
        <p className="mt-0.5 text-xs text-muted">Preview time-based states without waiting.</p>
        <div className="mt-3 flex flex-col gap-1.5">
          {NEXT_CALL_PRESETS.map((preset) => (
            <Button
              key={preset.minutes}
              variant="secondary"
              size="sm"
              disabled={pending !== null}
              loading={pending === preset.label}
              onClick={() =>
                run(
                  preset.label,
                  { action: "move-next-call", minutes: preset.minutes },
                  preset.label,
                )
              }
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-1.5 border-t border-line pt-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={pending !== null}
            loading={pending === "intro"}
            onClick={() =>
              run("intro", { action: "show-intro" }, "The first-time intro is back on Bookings")
            }
          >
            Show first-time intro
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={pending !== null}
            loading={pending === "reset"}
            onClick={() => run("reset", { action: "reset" }, "Demo data reset")}
          >
            Reset requests & calls
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
