import { receiptLines } from "./materials-returns-data.js";

const cases = {
  "10007": { mode: "immediate", received: false, schedulingId: "10003" },
  "10008": { mode: "immediate", received: true, schedulingId: "10004" },
  "10009": { mode: "deferred", received: false, schedulingId: "10005" },
  "10010": { mode: "none", received: false, schedulingId: "10006" },
  "10011": { mode: "immediate", received: true, schedulingId: "10007", full: true },
  "10012": { mode: "immediate", received: false, schedulingId: "10008", longComment: true },
};

export function getReturnContext(dispatchId) {
  if (!Object.hasOwn(cases, dispatchId)) return null;
  const scenario = cases[dispatchId];
  if (!scenario) return null;
  const items = receiptLines(scenario.mode).map((line) => scenario.full
    ? { ...line, accepted: 0, returned: line.delivered } : line);
  const registeredBy = { id: "receiver-1", name: "Laura Pineda", documentNumber: "1000123456" };
  const receipt = {
    movementType: "RECEIPT", registeredAt: "2026-12-10T14:12:00-05:00", registeredBy,
    validationStatus: "VALID", evidences: [],
  };
  /** @type {import("./materials-dev-source/types/material-traceability-pod").MaterialTraceabilityPodMilestone | null} */
  const returnReceipt = scenario.received ? {
    movementType: "RECEIPT", movementId: `return-receipt-${dispatchId}`,
    registeredAt: "2026-12-10T16:40:00-05:00",
    registeredBy: { id: "return-receiver-1", name: "Andrés Gómez", documentNumber: "1000456789" },
    validationStatus: "VALID", evidences: [],
  } : null;
  return {
    conciliationObservation: scenario.longComment
      ? Array.from({ length: 12 }, () => "Durante la verificación se encontraron diez unidades adicionales frente a la cantidad solicitada. Se revisaron el empaque, la identificación del material y las cantidades junto con el conductor. El excedente quedó relacionado con el documento original y separado de las cantidades aceptadas para conservar la trazabilidad de la novedad.").join("\n\n") + "\n\nReferencia de seguimiento: https://logistica.example/" + "referencia-operativa-".repeat(45)
      : "Se verificaron diez unidades adicionales frente a la cantidad solicitada. El excedente quedó relacionado con el documento original para conservar la trazabilidad de la novedad.",
    dispatchId, orderCode: `PED-2026-${dispatchId}`, schedulingId: scenario.schedulingId, items, receipt,
    operation: scenario.mode === "none" ? null : {
      id: `DEV-${dispatchId}`, originalDispatchId: dispatchId, schedulingId: scenario.schedulingId,
      mode: scenario.mode, destination: "Bodega principal Banasan · recepción de materiales",
      registeredAt: receipt.registeredAt, registeredBy, origin: "Finca El Retiro",
      received: scenario.received,
      receipt: returnReceipt,
    },
  };
}

export function getReturnFollowUp(dispatchId) {
  const operation = getReturnContext(dispatchId)?.operation;
  if (!operation) return undefined;
  if (operation.received) return { label: "Entrega y devolución confirmadas", nextCondition: "Devolución recibida", latestUpdate: operation.receipt.registeredAt };
  if (operation.mode === "deferred") return { label: "Entrega conciliada · devolución pendiente", nextCondition: "Programación posterior pendiente" };
  return { label: "Entrega conciliada · retorno abierto", nextCondition: "Confirmar recibido de devolución" };
}

export function getSchedulingReturnFollowUp(schedulingId) {
  const dispatchId = Object.keys(cases).find((id) => cases[id].schedulingId === schedulingId);
  return dispatchId ? getReturnFollowUp(dispatchId) : undefined;
}

export function dispatchForScheduling(schedulingId) {
  return Object.keys(cases).find((id) => cases[id].schedulingId === schedulingId);
}

export function getReturnById(returnId) {
  if (!isReturnId(returnId)) return null;
  const dispatchId = returnId.slice(4);
  const context = getReturnContext(dispatchId);
  return context?.operation?.id === returnId ? context : null;
}

export function isReturnId(value) {
  return typeof value === "string" && /^DEV-[1-9]\d{0,18}$/.test(value);
}
