"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircleIcon } from "@phosphor-icons/react";

import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usernameSchema } from "@/lib/validation";

import { onboardingApi } from "../api";
import { ProfileField } from "./profile-field";

export type UsernameStatus = "idle" | "checking" | "available" | "taken";

type UsernameFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  onStatusChange: (status: UsernameStatus) => void;
  formatError?: string;
};

export function UsernameField({
  value,
  onChange,
  onBlur,
  onStatusChange,
  formatError,
}: UsernameFieldProps) {
  const typed = value.trim().toLowerCase();
  const debounced = useDebouncedValue(typed, 400);
  const isValidFormat = usernameSchema.safeParse(debounced).success;

  const availability = useQuery({
    queryKey: ["username-availability", debounced],
    queryFn: () => onboardingApi.checkUsername(debounced),
    enabled: isValidFormat,
    staleTime: 30_000,
  });

  let status: UsernameStatus = "idle";
  if (typed && isValidFormat) {
    if (typed !== debounced || availability.isFetching) status = "checking";
    else if (availability.data) status = availability.data.available ? "available" : "taken";
  }

  useEffect(() => onStatusChange(status), [status, onStatusChange]);

  const error = formatError ?? (status === "taken" ? "This username is already taken." : undefined);
  const suggestions = status === "taken" ? (availability.data?.suggestions ?? []) : [];

  return (
    <ProfileField
      label="Username"
      htmlFor="username"
      error={error}
      helper={
        <>
          {suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs leading-[15px] text-[#73737a]">
              Try:
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onChange(suggestion)}
                  className="rounded-full bg-[#f2f2f5] px-2.5 py-1 text-[#17171c] hover:bg-line"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          <p className="flex items-center gap-1 text-xs leading-[15px] text-[#6c6c77]">
            {status === "available" && (
              <CheckCircleIcon weight="fill" className="size-3.5 text-success" aria-hidden />
            )}
            creators.app/{typed || "username"}
          </p>
        </>
      }
    >
      <div className="relative">
        <Input
          id="username"
          size="lg"
          placeholder="Choose a username"
          autoCapitalize="none"
          autoComplete="username"
          spellCheck={false}
          invalid={Boolean(error)}
          value={value}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value.replace(/\s/g, "").toLowerCase())}
          className="pr-10"
        />
        {status === "checking" && (
          <Spinner
            className="absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
            label="Checking username"
          />
        )}
      </div>
    </ProfileField>
  );
}
