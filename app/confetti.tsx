"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const DURATION_MS = 5000;

function scheduleIdle(callback: () => void): number {
  if (typeof window.requestIdleCallback === "function") {
    return window.requestIdleCallback(callback, { timeout: 2000 });
  }
  return window.setTimeout(callback, 200);
}

function cancelIdle(id: number) {
  if (typeof window.cancelIdleCallback === "function") {
    window.cancelIdleCallback(id);
  } else {
    window.clearTimeout(id);
  }
}

export default function ConfettiEffect() {
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let removeResize: (() => void) | undefined;
    let stopTimer: number | undefined;

    const idleId = scheduleIdle(() => {
      const update = () =>
        setSize({ width: window.innerWidth, height: window.innerHeight });
      update();
      window.addEventListener("resize", update);
      removeResize = () => window.removeEventListener("resize", update);
      stopTimer = window.setTimeout(() => {
        removeResize?.();
        setSize(null);
      }, DURATION_MS);
    });

    return () => {
      cancelIdle(idleId);
      removeResize?.();
      window.clearTimeout(stopTimer);
    };
  }, []);

  if (!size) return null;
  return <Confetti width={size.width} height={size.height} />;
}
