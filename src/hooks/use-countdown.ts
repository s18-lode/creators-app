"use client";

import { useEffect, useState } from "react";

/** Seconds left from `start`; call `restart()` to begin again (e.g. after resending a code). */
export function useCountdown(start: number) {
  const [seconds, setSeconds] = useState(start);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return { seconds, done: seconds <= 0, restart: (from = start) => setSeconds(from) };
}
