"use client";

import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import type { User } from "@/types/domain";

import { authApi } from "../api";
import { AuthHeading, BackButton } from "../components/auth-heading";
import { IdentityChip } from "../components/identity-chip";
import { PasswordInput } from "../components/password-input";

type PasswordStepProps = {
  email: string;
  onEdit: () => void;
  onForgotPassword: () => void;
  onSignedIn: (user: User) => void;
};

export function PasswordStep({ email, onEdit, onForgotPassword, onSignedIn }: PasswordStepProps) {
  const form = useForm({ defaultValues: { password: "" } });
  const error = form.formState.errors.password?.message;

  const onSubmit = form.handleSubmit(async ({ password }) => {
    try {
      const { user } = await authApi.login(email, password);
      onSignedIn(user);
    } catch (err) {
      form.setError("password", { message: getErrorMessage(err) }, { shouldFocus: true });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <BackButton onClick={onEdit} />
      <IdentityChip value={email} onEdit={onEdit} />
      <AuthHeading
        title="Enter your password"
        subtitle="Welcome back! Enter your password to continue."
      />

      <div className="flex flex-col gap-2">
        {/* lets password managers pair the saved login with this email */}
        <input type="email" value={email} autoComplete="username" readOnly hidden />
        <PasswordInput
          aria-label="Password"
          autoFocus
          autoComplete="current-password"
          placeholder="Enter your password"
          invalid={Boolean(error)}
          {...form.register("password", { required: "Enter your password." })}
        />
        {error && <FieldError>{error}</FieldError>}
        <button
          type="button"
          onClick={onForgotPassword}
          className="self-end text-lg leading-6 font-semibold text-ink hover:underline"
        >
          Forgot password?
        </button>
      </div>

      <Button
        type="submit"
        size="lg"
        block
        disabled={!form.watch("password")}
        loading={form.formState.isSubmitting}
      >
        Log In
      </Button>
    </form>
  );
}
