"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";

import { ProfileForm } from "./profile-form";

export function ProfileCard() {
  const { data: user, isLoading } = useCurrentUser();

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-line bg-white px-6 py-10 font-inter shadow-card-lg sm:px-10 sm:py-12">
      {isLoading ? (
        <div aria-busy className="flex flex-col items-center gap-6">
          <Skeleton className="h-8 w-60" />
          <Skeleton className="size-[90px] rounded-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <ProfileForm user={user} />
      )}
    </div>
  );
}
