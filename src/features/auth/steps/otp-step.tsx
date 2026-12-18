"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-field";
import { useCountdown } from "@/hooks/use-countdown";
import { getErrorMessage } from "@/lib/api-client";
import { OTP_LENGTH } from "@/lib/constants";
import type { User } from "@/types/domain";

import { authApi } from "../api";
import { AuthHeading, BackButton } from "../components/auth-heading";
import { OtpInput } from "../components/otp-input";

/** "+919876543210" → "+91 98765 43210" */
const formatPhone = (phone: string) => phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
const isComplete = (code: string) => new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code);

type OtpStepProps = {
  phone: string;
  resendInSeconds: number;
  onBack: () => void;
  onSignedIn: (user: User) => void;
};

export function OtpStep({ phone, resendInSeconds, onBack, onSignedIn }: OtpStepProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const countdown = useCountdown(resendInSeconds);

  async function verify(value = code) {
    if (!isComplete(value) || verifying) return;
    setVerifying(true);
    setError(null);
    try {
      const { user } = await authApi.verifyCode(phone, value);
      onSignedIn(user);
    } catch (err) {
      setError(getErrorMessage(err));
      setVerifying(false);
    }
  }

  async function resend() {
    setResending(true);
    setError(null);
    try {
      const result = await authApi.sendCode(phone.replace(/^\+91/, ""));
      countdown.restart(result.resendInSeconds);
      setCode("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void verify();
      }}
    >
      <BackButton onClick={onBack} />
      <AuthHeading
        title="Enter verification code"
        subtitle={`We sent a 6-digit code to ${formatPhone(phone)}.`}
      />

      <div className="flex flex-col gap-2">
        <OtpInput
          value={code}
          onChange={(value) => {
            setCode(value);
            setError(null);
          }}
          onComplete={(value) => void verify(value)}
          invalid={Boolean(error)}
          disabled={verifying}
        />
        {error && <FieldError>{error}</FieldError>}
      </div>

      <p className="text-center text-xs text-muted">
        Didn&apos;t get a code?{" "}
        {countdown.done ? (
          <button
            type="button"
            onClick={resend}
            disabled={resending}
            className="font-semibold text-ink hover:underline"
          >
            {resending ? "Sending…" : "Resend code"}
          </button>
        ) : (
          <span className="text-ink-soft">
            Resend in 00:{String(countdown.seconds).padStart(2, "0")}
          </span>
        )}
      </p>

      <Button type="submit" size="lg" block disabled={!isComplete(code)} loading={verifying}>
        Verify
      </Button>

      {process.env.NODE_ENV !== "production" && (
        <p className="-mt-3 text-center text-2xs text-subtle">Demo code: 123456</p>
      )}
    </form>
  );
}
