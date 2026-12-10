"use client";

import { Notice } from "@banasandev/banasan-ui";
import {
  getMaterialTraceabilityPodAction,
  traceabilityRequest,
  getMaterialTraceabilityConciliationAlerts,
  materialTraceabilityPodToRoute,
  type MaterialTraceabilityOrder,
  type MaterialTraceabilityPod,
} from "@features/supplies/material-traceability";
import { useQueryParams } from "@hooks/useQueryParams";
import { useEffect, useMemo, useState } from "react";
import { MaterialTraceabilityOrderDocuments } from "./material-traceability-order-documents";
import { MaterialTraceabilityPodEvidence } from "./material-traceability-pod-evidence";
import { MaterialTraceabilityProgressCard } from "./material-traceability-progress-card";
import { MaterialTraceabilityQueryEmptyState } from "./material-traceability-query-empty-state";
import { MaterialReceiptOutcome } from "../../materials-return-detail";
import { restoreTracePosition } from "../../materials-dev-query.js";
import { getReturnFollowUp } from "../../materials-return-model.js";
export function MaterialTraceabilityOrderTrace({
  order,
}: {
  order?: MaterialTraceabilityOrder;
}) {
  const { params, setParams } = useQueryParams();
  const queryDispatch = params.get("despacho") ?? "";
  const normalizedQueryDispatch = useMemo(
    () => queryDispatch.replace(/\D/g, ""),
    [queryDispatch],
  );
  const [pod, setPod] = useState<MaterialTraceabilityPod>();
  const [podError, setPodError] = useState<string>();
  const [isLoadingPod, setIsLoadingPod] = useState(false);
  const route = useMemo(
    () => (pod ? materialTraceabilityPodToRoute(pod) : order),
    [order, pod],
  );
  const conciliationAlerts = useMemo(
    () => (pod ? getMaterialTraceabilityConciliationAlerts(pod) : []),
    [pod],
  );

  useEffect(() => {
    if (!normalizedQueryDispatch) {
      setPod(undefined);
      setPodError(undefined);
      setIsLoadingPod(false);
      return;
    }

    let active = true;
    setPod(undefined);
    setIsLoadingPod(true);
    setPodError(undefined);
    void traceabilityRequest(
      getMaterialTraceabilityPodAction(normalizedQueryDispatch),
    )
      .then((response) => {
        if (!active) return;
        setPod(response.data);
        setPodError(
          response.ok && response.data
            ? undefined
            : (response.message ??
                "No fue posible consultar las pruebas de entrega."),
        );
      })
      .catch(() => {
        if (active)
          setPodError("No fue posible consultar las pruebas de entrega.");
      })
      .finally(() => {
        if (active) setIsLoadingPod(false);
      });
    return () => {
      active = false;
    };
  }, [normalizedQueryDispatch]);

  function selectScheduling(schedulingId: string) {
    setParams({
      despacho: undefined,
      programacion: schedulingId,
      vista: "programacion",
    });
  }

  useEffect(() => { if (pod || podError) restoreTracePosition(); }, [pod, podError]);

  function selectReturn(returnId: string) {
    setParams({ vista: "devolucion", devolucion: returnId, despacho: undefined, programacion: undefined }, { historyMode: "push" });
  }

  return (
    <div className="grid w-full min-w-0 gap-5">
      {podError ? <Notice variant="error">{podError}</Notice> : null}
      {isLoadingPod ? (
        <Notice variant="info">Consultando pruebas de entrega...</Notice>
      ) : null}
      {route ? (
        <MaterialTraceabilityProgressCard
          route={route}
          conciliationAlerts={conciliationAlerts}
          followUp={getReturnFollowUp(normalizedQueryDispatch)}
        />
      ) : !isLoadingPod ? (
        <MaterialTraceabilityQueryEmptyState
          hasQuery={Boolean(normalizedQueryDispatch)}
          idleDescription="Ingresa el identificador del despacho para consultar sus pruebas de entrega."
          stepCount={4}
        />
      ) : null}
      {pod ? (
        <MaterialTraceabilityPodEvidence key={`pod-${pod.orderDispatchId}`}
          pod={pod}
          onSelectScheduling={selectScheduling}
          receiptDetails={<MaterialReceiptOutcome dispatchId={pod.orderDispatchId} onViewReturn={selectReturn} />}
        />
      ) : null}
      {order ? (
        <>
          <MaterialTraceabilityOrderDocuments order={order} />
        </>
      ) : null}
    </div>
  );
}
