"use client";

import { CheckIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import type { ThemeColor, ThemeFont } from "@/types/domain";

import { THEME_COLORS, THEME_FONTS } from "../theme";

type ThemePickerProps = {
  color: ThemeColor;
  font: ThemeFont;
  onColorChange: (color: ThemeColor) => void;
  onFontChange: (font: ThemeFont) => void;
};

export function ThemePicker({ color, font, onColorChange, onFontChange }: ThemePickerProps) {
  return (
    <div className="rounded-2xl border border-line p-5">
      <h2 className="text-lg font-semibold text-ink-soft">Make it yours</h2>
      <p className="mt-1 text-sm text-muted">
        Pick a look for your site. You can change this anytime.
      </p>

      <fieldset className="mt-5">
        <legend className="mb-2.5 text-xs font-medium text-muted">Color</legend>
        <div className="flex gap-5">
          {THEME_COLORS.map((option) => {
            const selected = option.value === color;
            return (
              <label
                key={option.value}
                className="flex cursor-pointer flex-col items-center gap-1.5 text-xs text-muted"
              >
                <input
                  type="radio"
                  name="theme-color"
                  value={option.value}
                  checked={selected}
                  onChange={() => onColorChange(option.value)}
                  className="peer sr-only"
                />
                <span
                  style={{ backgroundColor: option.hex }}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full ring-offset-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-ink",
                    selected && "ring-2 ring-ink",
                  )}
                >
                  {selected && (
                    <CheckIcon weight="bold" className="size-4 text-white" aria-hidden />
                  )}
                </span>
                {option.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="mb-2.5 text-xs font-medium text-muted">Font</legend>
        <div className="flex flex-col gap-2">
          {THEME_FONTS.map((option) => {
            const selected = option.value === font;
            return (
              <label
                key={option.value}
                style={{ fontFamily: option.family }}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-btn border px-3.5 py-2.5 text-base transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink",
                  selected ? "border-ink bg-surface-muted" : "border-line hover:border-line-strong",
                )}
              >
                <input
                  type="radio"
                  name="theme-font"
                  value={option.value}
                  checked={selected}
                  onChange={() => onFontChange(option.value)}
                  className="sr-only"
                />
                <span className="w-6 text-lg font-semibold">Aa</span>
                {option.label}
                {selected && <CheckIcon weight="bold" className="ml-auto size-4" aria-hidden />}
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
