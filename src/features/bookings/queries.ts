"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api, getErrorMessage } from "@/lib/api-client";
import { formatINR } from "@/lib/format";
import { firstName, pluralize } from "@/lib/utils";
import type { Booking, DeclinePayload } from "@/types/domain";

import type { BookingsOverview } from "./types";

export const bookingsKey = ["bookings"] as const;

export function useBookings() {
  return useQuery({
    queryKey: bookingsKey,
    queryFn: () => api<BookingsOverview>("/api/bookings"),
    refetchInterval: 30_000, // pick up new requests and expiries without a reload
  });
}

/** Takes a request out of the cached list straight away; returns the old data for rollback. */
function useRemoveRequestOptimistically() {
  const queryClient = useQueryClient();

  return async (requestId: string) => {
    await queryClient.cancelQueries({ queryKey: bookingsKey });
    const previous = queryClient.getQueryData<BookingsOverview>(bookingsKey);
    if (previous) {
      queryClient.setQueryData<BookingsOverview>(bookingsKey, {
        ...previous,
        requests: previous.requests.filter((request) => request.id !== requestId),
      });
    }
    return previous;
  };
}

export function useAcceptRequest() {
  const queryClient = useQueryClient();
  const removeRequest = useRemoveRequestOptimistically();

  return useMutation({
    mutationFn: (id: string) =>
      api<{ booking: Booking; autoDeclined: string[] }>(`/api/requests/${id}/accept`, {
        method: "POST",
      }),
    onMutate: removeRequest,
    onError: (error, _id, previous) => {
      if (previous) queryClient.setQueryData(bookingsKey, previous);
      toast.error(getErrorMessage(error));
    },
    onSuccess: ({ booking, autoDeclined }) => {
      toast.success(`Call confirmed with ${firstName(booking.requester.name)}`, {
        description: autoDeclined.length
          ? `${autoDeclined.join(", ")} asked for the same time and ${autoDeclined.length === 1 ? "was" : "were"} refunded.`
          : undefined,
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}

export function useRestoreRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api<{ status: string }>(`/api/requests/${id}/restore`, { method: "POST" }),
    onSuccess: ({ status }) =>
      toast(status === "pending" ? "Request restored" : "That request has expired"),
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}

export function useDeclineRequest() {
  const queryClient = useQueryClient();
  const removeRequest = useRemoveRequestOptimistically();
  const restore = useRestoreRequest();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: DeclinePayload }) =>
      api<{ name: string; refundedInr: number }>(`/api/requests/${id}/decline`, {
        method: "POST",
        body: payload,
      }),
    onMutate: ({ id }) => removeRequest(id),
    onError: (error, _variables, previous) => {
      if (previous) queryClient.setQueryData(bookingsKey, previous);
      toast.error(getErrorMessage(error));
    },
    onSuccess: ({ name, refundedInr }, { id }) => {
      toast.success(`Request declined · ${firstName(name)} is refunded ${formatINR(refundedInr)}`, {
        duration: 8000,
        action: { label: "Undo", onClick: () => restore.mutate(id) },
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api<{ name: string; refundedInr: number }>(`/api/bookings/${id}/cancel`, { method: "POST" }),
    onSuccess: ({ name, refundedInr }) =>
      toast.success(`Call cancelled · ${firstName(name)} is refunded ${formatINR(refundedInr)}`),
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}

export function useCancelAllBookings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      api<{ cancelled: number; refundedInr: number }>("/api/bookings/cancel-all", {
        method: "POST",
      }),
    onSuccess: ({ cancelled, refundedInr }) =>
      toast.success(
        cancelled
          ? `${pluralize(cancelled, "call")} cancelled · ${formatINR(refundedInr)} refunded`
          : "No calls to cancel",
      ),
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingsKey }),
  });
}
