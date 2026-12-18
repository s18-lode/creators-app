import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { bookingsKey } from "@/features/bookings/queries";
import { api } from "@/lib/api-client";
import type { Availability, Pricing } from "@/types/domain";

export const availabilityKey = ["availability"] as const;
export const pricingKey = ["pricing"] as const;

export function useAvailability() {
  return useQuery({
    queryKey: availabilityKey,
    queryFn: () => api<{ availability: Availability }>("/api/availability"),
    select: (data) => data.availability,
    // A background refetch would reset the editor while someone is mid-edit.
    refetchOnWindowFocus: false,
  });
}

export function useSaveAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (availability: Availability) =>
      api<{ availability: Availability }>("/api/availability", {
        method: "PUT",
        body: { availability },
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(availabilityKey, data);
      // The first save switches Bookings from the intro to the dashboard.
      void queryClient.invalidateQueries({ queryKey: bookingsKey });
    },
  });
}

export function usePricing() {
  return useQuery({
    queryKey: pricingKey,
    queryFn: () => api<{ pricing: Pricing }>("/api/pricing"),
    select: (data) => data.pricing,
    refetchOnWindowFocus: false,
  });
}

export function useSavePricing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pricing: Pricing) =>
      api<{ pricing: Pricing }>("/api/pricing", { method: "PUT", body: { pricing } }),
    onSuccess: (data) => queryClient.setQueryData(pricingKey, data),
  });
}
