"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import type { User } from "@/types/domain";

export const currentUserKey = ["current-user"] as const;

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: () => api<{ user: User }>("/api/me"),
    select: (data) => data.user,
    staleTime: 60_000,
  });
}

export function fullName(user?: Pick<User, "firstName" | "lastName">) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(" ");
}
