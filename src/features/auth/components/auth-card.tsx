"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { currentUserKey } from "@/hooks/use-current-user";
import type { User } from "@/types/domain";

import { getPostAuthRoute } from "../api";
import { CreatePasswordStep } from "../steps/create-password-step";
import { IdentifyStep, type IdentifyMode } from "../steps/identify-step";
import { OtpStep } from "../steps/otp-step";
import { PasswordStep } from "../steps/password-step";
import { CheckInboxStep, ResetRequestStep } from "../steps/reset-password-steps";

// identify ─┬─ existing email ─▶ password ─▶ reset-request ─▶ check-inbox
//           ├─ new email ──────▶ create-password
//           └─ phone ──────────▶ otp
type Step =
  | { name: "identify"; mode: IdentifyMode }
  | { name: "password" }
  | { name: "create-password" }
  | { name: "otp"; resendInSeconds: number }
  | { name: "reset-request" }
  | { name: "check-inbox" };

/**
 * One component owns the whole sign-in flow so "Back" and "Edit" can return to
 * an earlier step without losing what the user typed.
 */
export function AuthCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<Step>({ name: "identify", mode: "email" });
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // stored with the +91 prefix

  const editIdentity = (mode: IdentifyMode = "email") => setStep({ name: "identify", mode });

  function handleSignedIn(user: User) {
    queryClient.setQueryData(currentUserKey, { user });
    router.replace(getPostAuthRoute(user, searchParams.get("next")));
    router.refresh();
  }

  return (
    <div
      aria-live="polite"
      className="w-full max-w-[560px] overflow-hidden rounded-3xl border border-line bg-white shadow-auth"
    >
      {step.name === "identify" ? (
        <IdentifyStep
          key={step.mode}
          mode={step.mode}
          email={email}
          phone={phone.replace(/^\+91/, "")}
          onModeChange={editIdentity}
          onEmailChecked={(value, exists) => {
            setEmail(value);
            setStep(exists ? { name: "password" } : { name: "create-password" });
          }}
          onCodeSent={(value, resendInSeconds) => {
            setPhone(value);
            setStep({ name: "otp", resendInSeconds });
          }}
          onSignedIn={handleSignedIn}
        />
      ) : (
        <div className="p-6 sm:p-12">
          {step.name === "password" && (
            <PasswordStep
              email={email}
              onEdit={() => editIdentity()}
              onForgotPassword={() => setStep({ name: "reset-request" })}
              onSignedIn={handleSignedIn}
            />
          )}
          {step.name === "create-password" && (
            <CreatePasswordStep
              email={email}
              onEdit={() => editIdentity()}
              onSignedIn={handleSignedIn}
            />
          )}
          {step.name === "otp" && (
            <OtpStep
              phone={phone}
              resendInSeconds={step.resendInSeconds}
              onBack={() => editIdentity("phone")}
              onSignedIn={handleSignedIn}
            />
          )}
          {step.name === "reset-request" && (
            <ResetRequestStep
              email={email}
              onBack={() => setStep({ name: "password" })}
              onEdit={() => editIdentity()}
              onSent={() => setStep({ name: "check-inbox" })}
            />
          )}
          {step.name === "check-inbox" && (
            <CheckInboxStep
              email={email}
              onEdit={() => editIdentity()}
              onBackToLogin={() => setStep({ name: "password" })}
            />
          )}
        </div>
      )}
    </div>
  );
}
