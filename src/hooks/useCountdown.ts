// ============================================================
// REUSABLE COUNTDOWN HOOK
// ============================================================
import { useState, useEffect } from "react";

export interface TimeLeft {
  days:    number;
  hours:   number;
  minutes: number;
  seconds: number;
  total:   number; // ms remaining
}

export function useCountdown(targetDate: string): TimeLeft {
  const calc = (): TimeLeft => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    const s = Math.floor(diff / 1000);
    return {
      days:    Math.floor(s / 86400),
      hours:   Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
      total:   diff,
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calc);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return timeLeft;
}
