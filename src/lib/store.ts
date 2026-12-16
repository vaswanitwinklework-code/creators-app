"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { AVAILABILITY, BOOKINGS, type Availability, type Booking } from "./booking-data";

// The query cache is the client-side "database": it survives navigation and resets on reload.
function useCached<T>(key: string, seed: T) {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: [key],
    queryFn: () => seed,
    initialData: seed,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const update = (next: (current: T) => T) => client.setQueryData<T>([key], (current) => next(current ?? seed));
  return [data ?? seed, update] as const;
}

export const useBookings = () => useCached<Booking[]>("bookings", BOOKINGS);
export const useAvailability = () => useCached<Availability>("availability", AVAILABILITY);

const noSubscribe = () => () => {};

export type CallState = "later" | "soon" | "live";

/** Demo switch for the next call's state: add ?call=soon or ?call=live to any dashboard URL. */
export function useCallState(): CallState {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      const fromUrl = new URLSearchParams(location.search).get("call");
      if (fromUrl) sessionStorage.setItem("call", fromUrl);
      const value = sessionStorage.getItem("call");
      return value === "soon" || value === "live" ? value : "later";
    },
    () => "later",
  );
}

export function useSessionFlag(key: string) {
  return useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem(key) === "1",
    () => false,
  );
}
