"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  MaterialTraceabilityConciliationAlert,
  MaterialTraceabilityRoute,
  MaterialTraceabilityStage,
} from "@features/supplies/material-traceability";

type ActiveConciliationTooltip = {
  alert: MaterialTraceabilityConciliationAlert;
  left: number;
  top: number;
};

export function useTraceJourney(route: MaterialTraceabilityRoute) {
  const [selectedStage, setSelectedStage] = useState<MaterialTraceabilityStage>(
    route.stage,
  );
  const [activeConciliationTooltip, setActiveConciliationTooltip] =
    useState<ActiveConciliationTooltip>();

  useEffect(() => {
    setSelectedStage(route.stage);
  }, [route.code, route.currentStatus.latestUpdate, route.stage]);

  const openConciliationAlert = useCallback(
    (alert: MaterialTraceabilityConciliationAlert) => {
      setSelectedStage(alert.stage);
      window.requestAnimationFrame(() => {
        const target = document.getElementById(alert.anchorId);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
          block: "center",
        });
      });
    },
    [],
  );

  const showConciliationTooltip = useCallback(
    (
      alert: MaterialTraceabilityConciliationAlert,
      target: HTMLButtonElement,
    ) => {
      const rect = target.getBoundingClientRect();
      const tooltipWidth = 240;
      const viewportPadding = 12;
      const left = Math.min(
        Math.max(
          rect.left + rect.width / 2,
          tooltipWidth / 2 + viewportPadding,
        ),
        window.innerWidth - tooltipWidth / 2 - viewportPadding,
      );

      setActiveConciliationTooltip({
        alert,
        left,
        top: Math.max(rect.top - 8, viewportPadding),
      });
    },
    [],
  );

  const hideConciliationTooltip = useCallback(() => {
    setActiveConciliationTooltip(undefined);
  }, []);

  return {
    activeConciliationTooltip,
    hideConciliationTooltip,
    openConciliationAlert,
    selectedStage,
    setSelectedStage,
    showConciliationTooltip,
  };
}
