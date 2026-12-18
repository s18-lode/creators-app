"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DeviceMobileIcon, EnvelopeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api-client";
import { emailSchema, phoneSchema } from "@/lib/validation";
import type { User } from "@/types/domain";

import { authApi } from "../api";
import { SocialSignIn } from "../components/social-sign-in";

export type IdentifyMode = "email" | "phone";

type IdentifyStepProps = {
  mode: IdentifyMode;
  email: string;
  phone: string;
  onModeChange: (mode: IdentifyMode) => void;
  onEmailChecked: (email: string, accountExists: boolean) => void;
  onCodeSent: (phone: string, resendInSeconds: number) => void;
  onSignedIn: (user: User) => void;
};

export function IdentifyStep(props: IdentifyStepProps) {
  return (
    <>
      <section className="flex flex-col items-center gap-6 px-6 pt-8 pb-6 sm:px-12 sm:pt-12 sm:pb-8">
        <div
          className="flex size-[72px] items-center justify-center rounded-full bg-surface-muted"
          aria-hidden
        >
          <span className="size-6 rounded-md bg-ink" />
        </div>
        <div className="flex w-full flex-col gap-1">
          <h1 className="text-2xl leading-7 font-semibold text-ink-soft">
            Welcome to Creators.app
          </h1>
          <p className="text-lg leading-6 text-muted">Please sign in or sign up below.</p>
        </div>
        {props.mode === "email" ? <EmailForm {...props} /> : <PhoneForm {...props} />}
      </section>

      <hr className="border-divider" />

      <section className="px-6 pt-6 pb-8 sm:px-12 sm:pt-8 sm:pb-12">
        <SocialSignIn onSignedIn={props.onSignedIn} />
      </section>
    </>
  );
}

function ModeSwitch({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 text-lg leading-6 font-semibold text-muted hover:text-ink [&_svg]:size-4"
    >
      {icon}
      {label}
    </button>
  );
}

const emailFormSchema = z.object({ email: emailSchema });

function EmailForm({ email, onEmailChecked, onModeChange }: IdentifyStepProps) {
  const form = useForm({ resolver: zodResolver(emailFormSchema), defaultValues: { email } });
  const error = form.formState.errors.email?.message;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const { exists } = await authApi.checkEmail(values.email);
      onEmailChecked(values.email.toLowerCase(), exists);
    } catch (err) {
      form.setError("email", { message: getErrorMessage(err) });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="email" className="text-lg leading-6 font-semibold text-ink-soft">
            Email
          </label>
          <ModeSwitch
            icon={<DeviceMobileIcon />}
            label="Use Mobile Number"
            onClick={() => onModeChange("phone")}
          />
        </div>
        <Input
          id="email"
          type="email"
          size="lg"
          autoComplete="email"
          autoFocus
          placeholder="you@email.com"
          invalid={Boolean(error)}
          aria-describedby={error ? "email-error" : undefined}
          {...form.register("email")}
        />
        {error && <FieldError id="email-error">{error}</FieldError>}
      </div>
      <Button
        type="submit"
        size="lg"
        block
        disabled={!form.watch("email")?.trim()}
        loading={form.formState.isSubmitting}
      >
        Continue with Email
      </Button>
    </form>
  );
}

const phoneFormSchema = z.object({ phone: phoneSchema });

function PhoneForm({ phone, onCodeSent, onModeChange }: IdentifyStepProps) {
  const form = useForm({ resolver: zodResolver(phoneFormSchema), defaultValues: { phone } });
  const error = form.formState.errors.phone?.message;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const result = await authApi.sendCode(values.phone);
      onCodeSent(result.phone, result.resendInSeconds);
    } catch (err) {
      form.setError("phone", { message: getErrorMessage(err) });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="phone" className="text-lg leading-6 font-semibold text-ink-soft">
            Mobile number
          </label>
          <ModeSwitch
            icon={<EnvelopeIcon />}
            label="Use Email"
            onClick={() => onModeChange("email")}
          />
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg leading-6 text-ink-soft">
            +91
          </span>
          <Input
            id="phone"
            type="tel"
            size="lg"
            inputMode="numeric"
            autoComplete="tel-national"
            autoFocus
            maxLength={12}
            placeholder="00000 00000"
            className="pl-[52px]"
            invalid={Boolean(error)}
            {...form.register("phone")}
          />
        </div>
        {error && <FieldError>{error}</FieldError>}
      </div>
      <Button
        type="submit"
        size="lg"
        block
        disabled={!form.watch("phone")?.trim()}
        loading={form.formState.isSubmitting}
      >
        Send Code
      </Button>
    </form>
  );
}
