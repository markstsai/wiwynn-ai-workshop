import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface NumberTickerProps {
  value: number;
  direction?: "up" | "down";
  delay?: number;
  decimalPlaces?: number;
  duration?: number;
  className?: string;
}

export function NumberTicker({
  value,
  direction = "up",
  delay = 0,
  decimalPlaces = 0,
  duration = 1200,
  className,
}: NumberTickerProps) {
  const [displayed, setDisplayed] = useState<number>(
    direction === "down" ? value : 0
  );
  const startedRef = useRef(false);
  const rafRef = useRef<number>();

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const start = direction === "down" ? value : 0;
    const end = direction === "down" ? 0 : value;
    const beginAt = performance.now() + delay;

    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - beginAt) / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(start + (end - start) * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayed(end);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, direction, delay, duration]);

  return (
    <span className={cn("inline-block tabular-nums", className)}>
      {displayed.toLocaleString("en-US", {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      })}
    </span>
  );
}
