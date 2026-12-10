import type {
  MaterialTraceabilityPod,
  MaterialTraceabilityPodActor,
  MaterialTraceabilityPodMilestone,
  MaterialTraceabilityRoute,
  MaterialTraceabilityStage,
  MaterialTraceabilityStageDetail,
} from "@features/supplies/material-traceability";

const podStages: MaterialTraceabilityStage[] = [
  "AVAILABLE",
  "TRANSPORT_SCHEDULED",
  "IN_TRANSIT",
  "DELIVERED",
];

function actorLabel(actor?: MaterialTraceabilityPodActor): string {
  return actor ? [actor.name, actor.documentNumber].filter(Boolean).join(" · ") : "Sin responsable";
}

function milestoneFor(
  pod: MaterialTraceabilityPod,
  movementType: MaterialTraceabilityPodMilestone["movementType"],
): MaterialTraceabilityPodMilestone {
  return pod.milestones.find((milestone) => milestone.movementType === movementType) ?? {
    movementType,
    validationStatus: "PENDING_VALIDATION",
    evidences: [],
  };
}

function milestoneEvidenceLabel(milestone: MaterialTraceabilityPodMilestone): string {
  return milestone.validationStatus === "VALID" ? "POD válido" : "Pendiente de evidencia obligatoria";
}

function routeStage(pod: MaterialTraceabilityPod): MaterialTraceabilityStage {
  const dispatch = milestoneFor(pod, "DISPATCH");
  const receipt = milestoneFor(pod, "RECEIPT");

  if (receipt.movementId || pod.orderDispatchStageCode === "CLOSED") return "DELIVERED";
  if (dispatch.movementId || pod.orderDispatchStageCode === "RECEIPT") return "IN_TRANSIT";
  if (pod.orderDispatchStageCode === "SCHEDULED") return "TRANSPORT_SCHEDULED";
  return "AVAILABLE";
}

function buildStageDetails(
  pod: MaterialTraceabilityPod,
  dispatch: MaterialTraceabilityPodMilestone,
  receipt: MaterialTraceabilityPodMilestone,
): Record<MaterialTraceabilityStage, MaterialTraceabilityStageDetail> {
  const destination = pod.farm
    ? `${pod.farm.code} - ${pod.farm.name ?? "Finca sin nombre"}`
    : "Destino no disponible";
  const ownerCompany = pod.ownerCompanyName || "Empresa no disponible";
  const schedulingCreator = actorLabel(pod.scheduling?.createdBy);

  return {
    AVAILABLE: {
      description: "La orden fue creada y aún no tiene una programación de transporte activa.",
      responsible: actorLabel(pod.supplyOrderCreatedBy),
      location: ownerCompany,
      evidence: "Sin evidencia",
    },
    TRANSPORT_SCHEDULED: {
      description: "El transporte está programado y espera el registro de salida de materiales.",
      responsible: schedulingCreator,
      location: ownerCompany,
      evidence: "Pendiente de salida",
    },
    IN_TRANSIT: {
      description: dispatch.movementId
        ? "La salida de materiales fue registrada; falta confirmar el recibido en finca."
        : "El despacho está en tránsito hacia la finca asociada.",
      responsible: pod.scheduling?.driverName ?? "Conductor no disponible",
      location: "En ruta",
      evidence:
        dispatch.validationStatus === "VALID"
          ? "POD inicial validado"
          : milestoneEvidenceLabel(dispatch),
    },
    PARTIALLY_DELIVERED: {
      description: "El POD de materiales no registra entregas parciales por despacho.",
      responsible: "No aplica",
      location: destination,
      evidence: "No aplica",
    },
    DELIVERED: {
      description: receipt.movementId
        ? "El recibido de materiales fue registrado en la finca asociada."
        : "El despacho fue cerrado sin un movimiento de recibido disponible en el POD.",
      responsible: actorLabel(receipt.registeredBy),
      location: destination,
      evidence:
        receipt.validationStatus === "VALID"
          ? "POD final validado"
          : milestoneEvidenceLabel(receipt),
    },
  };
}

export function materialTraceabilityPodToRoute(
  pod: MaterialTraceabilityPod,
): MaterialTraceabilityRoute {
  const dispatch = milestoneFor(pod, "DISPATCH");
  const receipt = milestoneFor(pod, "RECEIPT");
  const stage = routeStage(pod);
  const details = buildStageDetails(pod, dispatch, receipt);
  const latestUpdate = stage === "AVAILABLE"
    ? pod.supplyOrderCreatedAt
    : stage === "TRANSPORT_SCHEDULED"
      ? pod.scheduling?.createdAt ?? ""
      : stage === "DELIVERED"
        ? receipt.registeredAt ?? ""
        : dispatch.registeredAt ?? "";
  const nextCondition: Record<MaterialTraceabilityStage, string> = {
    AVAILABLE: "Programar transporte",
    TRANSPORT_SCHEDULED: "Registrar salida de materiales",
    IN_TRANSIT: "Registrar recibido de materiales",
    PARTIALLY_DELIVERED: "Completar entregas pendientes",
    DELIVERED: "COMPLETADO",
  };

  return {
    code: pod.orderCode,
    stage,
    visibleStages: podStages,
    currentStatus: {
      responsible: details[stage].responsible,
      ...(stage === "DELIVERED" ? {} : { duration: "Sin movimiento registrado" }),
      description: details[stage].description,
      latestUpdate,
      nextCondition: nextCondition[stage],
    },
    journey: {
      AVAILABLE: { startedAt: pod.supplyOrderCreatedAt },
      ...(pod.scheduling?.createdAt
        ? { TRANSPORT_SCHEDULED: { startedAt: pod.scheduling.createdAt } }
        : {}),
      ...(dispatch.registeredAt ? { IN_TRANSIT: { startedAt: dispatch.registeredAt } } : {}),
      ...(receipt.registeredAt
        ? {
            IN_TRANSIT: { startedAt: dispatch.registeredAt, completedAt: receipt.registeredAt },
            DELIVERED: { startedAt: receipt.registeredAt },
          }
        : {}),
    },
    stageDetails: details,
  };
}
