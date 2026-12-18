"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-field";
import { useCountdown } from "@/hooks/use-countdown";
import { getErrorMessage } from "@/lib/api-client";

import { authApi } from "../api";
import { AuthHeading, BackButton } from "../components/auth-heading";
import { IdentityChip } from "../components/identity-chip";

type ResetRequestStepProps = {
  email: string;
  onBack: () => void;
  onEdit: () => void;
  onSent: () => void;
};

export function ResetRequestStep({ email, onBack, onEdit, onSent }: ResetRequestStepProps) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendLink() {
    setSending(true);
    setError(null);
    try {
      await authApi.requestPasswordReset(email);
      onSent();
    } catch (err) {
      setError(getErrorMessage(err));
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <BackButton onClick={onBack} />
      <IdentityChip value={email} onEdit={onEdit} />
      <AuthHeading
        title="Reset your password"
        subtitle="We'll send a reset link to the email above."
      />
      {error && <FieldError>{error}</FieldError>}
      <Button size="lg" block onClick={sendLink} loading={sending}>
        Send Reset Link
      </Button>
    </div>
  );
}

type CheckInboxStepProps = {
  email: string;
  onEdit: () => void;
  onBackToLogin: () => void;
};

export function CheckInboxStep({ email, onEdit, onBackToLogin }: CheckInboxStepProps) {
  const countdown = useCountdown(30);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  async function resend() {
    setStatus("sending");
    try {
      await authApi.requestPasswordReset(email);
      setStatus("sent");
      countdown.restart();
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <BackButton onClick={onBackToLogin} />
      <IdentityChip value={email} onEdit={onEdit} />
      <AuthHeading
        title="Check your inbox"
        subtitle={`We've sent a password reset link to ${email}.`}
      />
      <Button size="lg" block onClick={onBackToLogin}>
        Back to Log In
      </Button>
      <p className="text-center text-xs text-muted" aria-live="polite">
        Didn&apos;t get it?{" "}
        {countdown.done ? (
          <button
            type="button"
            onClick={resend}
            disabled={status === "sending"}
            className="font-semibold text-ink hover:underline"
          >
            {status === "sending" ? "Sending…" : "Resend link"}
          </button>
        ) : (
          <span className="text-ink-soft">
            Resend in 00:{String(countdown.seconds).padStart(2, "0")}
          </span>
        )}
        {status === "sent" && !countdown.done && <span className="text-success"> Sent again.</span>}
        {status === "failed" && <span className="text-error"> Couldn&apos;t send. Try again.</span>}
      </p>
    </div>
  );
}
