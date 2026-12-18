"use client";

import { useEffect, useState } from "react";

/** Re-renders every `intervalMs` with the current time. Drives countdowns and call states. */
export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
