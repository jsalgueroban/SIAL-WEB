import type {
  MaterialTraceabilityPod,
  MaterialTraceabilityPodConciliationItem,
  MaterialTraceabilityPodMilestone,
  MaterialTraceabilityStage,
} from "@features/supplies/material-traceability";

export type MaterialTraceabilityConciliationTone = "error" | "warning";
export type MaterialTraceabilityConciliationKind = "SHORTAGE" | "SURPLUS" | "DIFFERENT_REFERENCE";

export type MaterialTraceabilityConciliationAlert = {
  anchorId: string;
  items: MaterialTraceabilityPodConciliationItem[];
  kind: MaterialTraceabilityConciliationKind;
  legacyObservation?: string;
  stage: MaterialTraceabilityStage;
  title: string;
  tone: MaterialTraceabilityConciliationTone;
  tooltip: string;
};

function quantityIsNegative(value: string): boolean {
  const quantity = Number(value.trim().replace(",", "."));
  return Number.isFinite(quantity) && quantity < 0;
}

function quantityIsPositive(value: string): boolean {
  const quantity = Number(value.trim().replace(",", "."));
  return Number.isFinite(quantity) && quantity > 0;
}

function movementLabel(movementType: MaterialTraceabilityPodMilestone["movementType"]): string {
  return movementType === "DISPATCH" ? "Salida de materiales" : "Recibido de materiales";
}

function stageForMovement(movementType: MaterialTraceabilityPodMilestone["movementType"]): MaterialTraceabilityStage {
  return movementType === "DISPATCH" ? "IN_TRANSIT" : "DELIVERED";
}

function anchorForMovement(
  movementType: MaterialTraceabilityPodMilestone["movementType"],
  kind: MaterialTraceabilityConciliationKind,
): string {
  return `material-traceability-conciliation-${movementType.toLowerCase()}-${kind.toLowerCase()}`;
}

function buildAlert(
  milestone: MaterialTraceabilityPodMilestone,
  kind: MaterialTraceabilityConciliationKind,
  items: MaterialTraceabilityPodConciliationItem[],
): MaterialTraceabilityConciliationAlert | undefined {
  if (items.length === 0) return undefined;
  const label = movementLabel(milestone.movementType);
  const presentation = {
    SHORTAGE: {
      title:
        milestone.conciliation?.status === "NOT_DELIVERED"
          ? `${label}: materiales no entregados`
          : `${label}: material incompleto`,
      tooltip: "Hay un faltante o material no entregado. Ver detalle de conciliación.",
      tone: "error" as const,
    },
    SURPLUS: {
      title: `${label}: material sobrante`,
      tooltip: "Hay material sobrante. Ver detalle de conciliación.",
      tone: "warning" as const,
    },
    DIFFERENT_REFERENCE: {
      title: `${label}: referencia de material diferente`,
      tooltip: "Se registró una referencia de material diferente. Ver detalle de conciliación.",
      tone: "error" as const,
    },
  }[kind];

  return {
    anchorId: anchorForMovement(milestone.movementType, kind),
    items,
    kind,
    legacyObservation: milestone.conciliation?.observation,
    stage: stageForMovement(milestone.movementType),
    ...presentation,
  };
}

export function getMaterialTraceabilityConciliationAlertsForMilestone(
  milestone: MaterialTraceabilityPodMilestone,
): MaterialTraceabilityConciliationAlert[] {
  const conciliation = milestone.conciliation;
  if (!conciliation) return [];

  const differentReferenceItems = conciliation.items.filter(
    (item) => item.result === "DIFFERENT_REFERENCE",
  );
  const shortageItems = conciliation.items.filter(
    (item) =>
      item.result !== "DIFFERENT_REFERENCE" &&
      (quantityIsNegative(item.differenceQuantity) || conciliation.status === "NOT_DELIVERED"),
  );
  const surplusItems = conciliation.items.filter((item) => quantityIsPositive(item.differenceQuantity));

  return [
    buildAlert(milestone, "SHORTAGE", shortageItems),
    buildAlert(milestone, "SURPLUS", surplusItems),
    buildAlert(milestone, "DIFFERENT_REFERENCE", differentReferenceItems),
  ].filter((alert): alert is MaterialTraceabilityConciliationAlert => Boolean(alert));
}

/** Compatibilidad para consumidores que esperan la primera alerta de un hito. */
export function getMaterialTraceabilityConciliationAlert(
  milestone: MaterialTraceabilityPodMilestone,
): MaterialTraceabilityConciliationAlert | undefined {
  return getMaterialTraceabilityConciliationAlertsForMilestone(milestone)[0];
}

export function getMaterialTraceabilityConciliationAlerts(
  pod: MaterialTraceabilityPod,
): MaterialTraceabilityConciliationAlert[] {
  return pod.milestones.flatMap(getMaterialTraceabilityConciliationAlertsForMilestone);
}
