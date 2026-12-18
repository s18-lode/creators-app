"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { currentUserKey } from "@/hooks/use-current-user";
import { ApiError, getErrorMessage } from "@/lib/api-client";
import { profileSchema, type ProfileInput } from "@/lib/validation";
import type { User } from "@/types/domain";

import { onboardingApi } from "../api";
import { AvatarUpload } from "./avatar-upload";
import { ProfileField, ProfileFieldError } from "./profile-field";
import { UsernameField, type UsernameStatus } from "./username-field";

const PROFILE_FIELDS = ["firstName", "lastName", "username"] as const;

export function ProfileForm({ user }: { user?: User }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl);
  const [avatarError, setAvatarError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const handleUsernameStatus = useCallback(
    (status: UsernameStatus) => setUsernameStatus(status),
    [],
  );

  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      username: user?.username ?? "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  const allFilled = form.watch(PROFILE_FIELDS).every((value) => value.trim());

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(undefined);
    if (!avatarUrl) {
      setAvatarError("A profile photo is required.");
      return;
    }
    if (usernameStatus === "taken" || usernameStatus === "checking") return;

    try {
      const { user: updated } = await onboardingApi.saveProfile({ ...values, avatarUrl });
      queryClient.setQueryData(currentUserKey, { user: updated });
      router.push("/onboarding/website");
    } catch (error) {
      const field = error instanceof ApiError ? error.field : undefined;
      if (field === "avatar") setAvatarError(getErrorMessage(error));
      else if (field && (PROFILE_FIELDS as readonly string[]).includes(field)) {
        form.setError(field as keyof ProfileInput, { message: getErrorMessage(error) });
      } else setFormError(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-[28px] leading-[34px] font-bold text-ink-soft">
          Complete your profile
        </h1>
        <p className="text-base leading-[17px] text-muted">This is how fans will see you.</p>
      </div>

      <AvatarUpload
        value={avatarUrl}
        error={avatarError}
        onChange={(url) => {
          setAvatarUrl(url);
          setAvatarError(undefined);
        }}
      />

      <div className="flex w-full flex-col gap-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ProfileField label="First Name" htmlFor="firstName" error={errors.firstName?.message}>
            <Input
              id="firstName"
              size="lg"
              autoComplete="given-name"
              placeholder="First name"
              invalid={Boolean(errors.firstName)}
              {...form.register("firstName")}
            />
          </ProfileField>
          <ProfileField label="Last Name" htmlFor="lastName" error={errors.lastName?.message}>
            <Input
              id="lastName"
              size="lg"
              autoComplete="family-name"
              placeholder="Last name"
              invalid={Boolean(errors.lastName)}
              {...form.register("lastName")}
            />
          </ProfileField>
        </div>

        <Controller
          control={form.control}
          name="username"
          render={({ field }) => (
            <UsernameField
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              onStatusChange={handleUsernameStatus}
              formatError={errors.username?.message}
            />
          )}
        />

        {formError && <ProfileFieldError>{formError}</ProfileFieldError>}

        <Button
          type="submit"
          size="lg"
          block
          className="font-medium"
          disabled={!allFilled || usernameStatus === "taken"}
          loading={isSubmitting}
          loadingText="Saving…"
        >
          Continue
        </Button>
      </div>
    </form>
  );
}
