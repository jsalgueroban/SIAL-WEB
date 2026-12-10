"use client";

import { useEffect, useRef, useState } from "react";

export function useJourneyVehicle(routeKey: string, currentIndex: number) {
  const [motion, setMotion] = useState({
    index: 0,
    moving: false,
    ready: false,
  });
  const position = useRef({ routeKey: "", index: 0 });

  useEffect(() => {
    const target = Math.max(0, currentIndex);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timers: number[] = [];
    const frames: number[] = [];
    let cancelled = false;
    const clear = () => {
      timers.forEach(window.clearTimeout);
      frames.forEach(window.cancelAnimationFrame);
    };
    const snap = () => {
      clear();
      position.current = { routeKey, index: target };
      setMotion({ index: target, moving: false, ready: true });
    };
    const advance = (index: number) => {
      if (cancelled) return;
      if (index === target) {
        setMotion({ index, moving: false, ready: true });
        return;
      }
      const next = index + Math.sign(target - index);
      position.current = { routeKey, index: next };
      setMotion({ index: next, moving: true, ready: true });
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setMotion({ index: next, moving: false, ready: true });
          timers.push(window.setTimeout(() => advance(next), 110));
        }, 620),
      );
    };
    const preferenceChanged = () => {
      if (media.matches) snap();
    };
    if (media.matches) snap();
    else {
      const start =
        position.current.routeKey === routeKey ? position.current.index : 0;
      position.current = { routeKey, index: start };
      setMotion({ index: start, moving: false, ready: false });
      frames.push(
        window.requestAnimationFrame(() => {
          frames.push(window.requestAnimationFrame(() => advance(start)));
        }),
      );
    }
    media.addEventListener("change", preferenceChanged);
    return () => {
      cancelled = true;
      clear();
      media.removeEventListener("change", preferenceChanged);
    };
  }, [routeKey, currentIndex]);

  return motion;
}
