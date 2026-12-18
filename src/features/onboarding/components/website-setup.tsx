"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LinkIcon, LockIcon, SparkleIcon } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { currentUserKey, useCurrentUser } from "@/hooks/use-current-user";
import { getErrorMessage } from "@/lib/api-client";
import type { ThemeColor, ThemeFont } from "@/types/domain";

import { onboardingApi } from "../api";
import { ThemePicker } from "./theme-picker";
import { WebsitePreview } from "./website-preview";

const BENEFITS = [
  { Icon: LockIcon, text: "Post exclusive content for your subscribers" },
  { Icon: SparkleIcon, text: "Sell memberships & one-off unlocks" },
  { Icon: LinkIcon, text: "Replace every other bio link with this one" },
];

export function WebsiteSetup() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useCurrentUser();

  // Unset until the creator picks something, so the saved theme shows first.
  const [color, setColor] = useState<ThemeColor>();
  const [font, setFont] = useState<ThemeFont>();
  const [saving, setSaving] = useState<"build" | "skip" | null>(null);

  const selectedColor = color ?? user?.theme.color ?? "purple";
  const selectedFont = font ?? user?.theme.font ?? "inter";

  async function finish(action: "build" | "skip") {
    setSaving(action);
    try {
      const { user: updated } = await onboardingApi.saveTheme(selectedColor, selectedFont);
      queryClient.setQueryData(currentUserKey, { user: updated });
      if (action === "build") toast.success("Your website look is saved");
      router.push("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSaving(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1344px] px-4 pt-10 pb-16 font-inter sm:px-12">
      <header className="text-center">
        <h1 className="text-[26px] leading-9 font-bold text-ink-soft sm:text-[30px]">
          Here&apos;s your website
        </h1>
        <p className="mt-1 text-md leading-[18px] text-muted">
          Preview and customize the look — you can always change this later.
        </p>
      </header>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,800px)_1fr]">
        <div className="flex flex-col gap-6">
          {isLoading ? (
            <Skeleton className="h-[520px] rounded-2xl" />
          ) : (
            <WebsitePreview user={user} color={selectedColor} font={selectedFont} />
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="brand"
              className="h-12"
              onClick={() => finish("build")}
              loading={saving === "build"}
              disabled={saving !== null}
            >
              Complete Building the Website
            </Button>
            <Button
              variant="secondary"
              className="h-12"
              onClick={() => finish("skip")}
              loading={saving === "skip"}
              disabled={saving !== null}
            >
              Skip to Dashboard
            </Button>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <ThemePicker
            color={selectedColor}
            font={selectedFont}
            onColorChange={setColor}
            onFontChange={setFont}
          />
          <ul className="flex flex-col gap-3 rounded-2xl border border-line p-5 text-sm text-ink-soft">
            {BENEFITS.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5">
                <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
