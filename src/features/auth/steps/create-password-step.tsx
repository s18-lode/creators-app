"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import { newPasswordSchema, PASSWORD_RULES } from "@/lib/validation";
import type { User } from "@/types/domain";

import { authApi } from "../api";
import { AuthHeading, BackButton } from "../components/auth-heading";
import { IdentityChip } from "../components/identity-chip";
import { PasswordInput } from "../components/password-input";

const schema = z.object({ password: newPasswordSchema });

type CreatePasswordStepProps = {
  email: string;
  onEdit: () => void;
  onSignedIn: (user: User) => void;
};

export function CreatePasswordStep({ email, onEdit, onSignedIn }: CreatePasswordStepProps) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { password: "" } });
  const error = form.formState.errors.password?.message;

  const onSubmit = form.handleSubmit(async ({ password }) => {
    try {
      const { user } = await authApi.signup(email, password);
      onSignedIn(user);
    } catch (err) {
      form.setError("password", { message: getErrorMessage(err) });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <BackButton onClick={onEdit} />
      <IdentityChip value={email} onEdit={onEdit} />
      <AuthHeading
        title="Create a password"
        subtitle="You're creating a new Creators.app account."
      />

      <div className="flex flex-col gap-2">
        <input type="email" value={email} autoComplete="username" readOnly hidden />
        <PasswordInput
          aria-label="New password"
          autoFocus
          autoComplete="new-password"
          placeholder="Create a password"
          invalid={Boolean(error)}
          {...form.register("password")}
        />
        {error ? (
          <FieldError>{error}</FieldError>
        ) : (
          <p className="text-xs text-muted">{PASSWORD_RULES}</p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        block
        disabled={!form.watch("password")}
        loading={form.formState.isSubmitting}
        loadingText="Creating account…"
      >
        Create Account
      </Button>
    </form>
  );
}
