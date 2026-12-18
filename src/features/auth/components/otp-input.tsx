"use client";

import { useRef } from "react";

import { OTP_LENGTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

type OtpInputProps = {
  value: string;
  onChange: (code: string) => void;
  /** Fires when the last box is filled (typed or pasted). */
  onComplete?: (code: string) => void;
  invalid?: boolean;
  disabled?: boolean;
};

const EMPTY = " ";

/**
 * Six single-digit boxes. Empty boxes are stored as spaces so the other digits
 * keep their position when one in the middle is cleared.
 */
export function OtpInput({ value, onChange, onComplete, invalid, disabled }: OtpInputProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  // Holds the newest value between renders so fast typing doesn't drop digits.
  const latest = useRef(value);
  latest.current = value;

  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => (value[i] ?? EMPTY).trim());
  const focusBox = (index: number) =>
    inputs.current[Math.min(Math.max(index, 0), OTP_LENGTH - 1)]?.focus();

  function setDigit(index: number, digit: string) {
    if (index < 0) return;
    const next = Array.from({ length: OTP_LENGTH }, (_, i) => latest.current[i] ?? EMPTY);
    next[index] = digit || EMPTY;
    const code = next.join("").trimEnd();
    latest.current = code;
    onChange(code);
    if (index === OTP_LENGTH - 1 && /^\d+$/.test(code) && code.length === OTP_LENGTH)
      onComplete?.(code);
  }

  function handlePaste(event: React.ClipboardEvent) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    latest.current = pasted;
    onChange(pasted);
    focusBox(pasted.length);
    if (pasted.length === OTP_LENGTH) onComplete?.(pasted);
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      setDigit(index, event.key);
      focusBox(index + 1);
    } else if (event.key === "Backspace") {
      event.preventDefault();
      if (digits[index]) {
        setDigit(index, "");
      } else {
        setDigit(index - 1, "");
        focusBox(index - 1);
      }
    } else if (event.key === "ArrowLeft") {
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      focusBox(index + 1);
    }
  }

  return (
    <div role="group" aria-label="Verification code" className="flex justify-between gap-2">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          value={digit}
          disabled={disabled}
          autoFocus={index === 0}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          onPaste={handlePaste}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={(event) => event.target.select()}
          // Covers mobile keyboards and autofill, which don't always send key events.
          onChange={(event) => {
            const digit = event.target.value.replace(/\D/g, "").slice(-1);
            if (!digit) return;
            setDigit(index, digit);
            focusBox(index + 1);
          }}
          className={cn(
            "aspect-square w-full max-w-14 min-w-0 rounded-lg border border-line bg-white text-center text-[20px] leading-6 font-medium text-ink-soft",
            "focus:border-ink focus:outline-none disabled:bg-surface-muted",
            invalid && "border-[1.5px] border-error text-error focus:border-error",
          )}
        />
      ))}
    </div>
  );
}
