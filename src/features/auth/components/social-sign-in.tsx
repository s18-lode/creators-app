"use client";

import { useState } from "react";

import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/lib/api-client";
import type { User } from "@/types/domain";

import { authApi } from "../api";
import { AppleIcon, GoogleIcon } from "./provider-icons";

type Provider = "google" | "apple";

const PROVIDERS: { id: Provider; label: string; Icon: typeof GoogleIcon }[] = [
  { id: "google", label: "Sign in with Google", Icon: GoogleIcon },
  { id: "apple", label: "Sign in with Apple", Icon: AppleIcon },
];

export function SocialSignIn({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [pending, setPending] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(provider: Provider) {
    setPending(provider);
    setError(null);
    try {
      const { user } = await authApi.socialSignIn(provider);
      onSignedIn(user);
    } catch (err) {
      setError(getErrorMessage(err));
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {PROVIDERS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          disabled={pending !== null}
          onClick={() => signIn(id)}
          className="flex h-[42px] items-center justify-center gap-2.5 rounded-xl border border-line bg-surface-soft px-6 text-lg leading-6 font-semibold text-ink-soft transition-colors hover:bg-surface-muted disabled:opacity-60"
        >
          {pending === id ? <Spinner className="size-4" /> : <Icon className="size-5" />}
          {label}
        </button>
      ))}
      {error && (
        <p role="alert" className="text-center text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
