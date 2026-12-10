export { useJourneyVehicle } from "./materials-dev-source/hooks/use-journey-vehicle.ts";
export { useTraceJourney } from "./materials-dev-source/hooks/use-trace-journey.ts";
export { MaterialTraceabilityProgressCard } from "./materials-dev-source/components/material-traceability-progress-card.tsx";
export { materialTraceabilityPodToRoute } from "./materials-dev-source/utils/material-traceability-pod-route.ts";
export { getMaterialTraceabilityConciliationAlerts, getMaterialTraceabilityConciliationAlertsForMilestone } from "./materials-dev-source/utils/material-traceability-conciliation.ts";
export { isPositiveInteger } from "./materials-dev-source/utils/positive-integer.ts";
export { traceabilityRequest } from "./materials-dev-source/utils/traceability-request.ts";
import { dispatchForScheduling, getReturnContext } from "./materials-return-model.js";

const actor = { id: "receiver-1", name: "Laura Pineda", documentNumber: "1000123456" };
const planner = { id: "planner-1", name: "Carlos Mendoza", documentNumber: "1000234567" };

// Adaptación exclusiva del transporte de datos: los componentes dev se conservan intactos.
export async function getMaterialTraceabilityPodAction(id) {
  const context = getReturnContext(id);
  if (!context) return { ok: false, message: "No se encontró el despacho consultado." };
  const lines = context.items.map((line) => ({
    orderDispatchItemId: line.code, materialCode: line.code, materialName: line.name,
    requestedQuantity: String(line.requested), reportedQuantity: String(line.delivered),
    differenceQuantity: String(line.delivered - line.requested), unitOfMeasureCode: line.unit,
    result: line.delivered === line.requested ? "COMPLETE" : "QUANTITY_DIFFERENT",
    observation: line.delivered === line.requested ? undefined : context.conciliationObservation,
  }));
  const conciliationStatus = lines.some((line) => line.differenceQuantity !== "0") ? "INCOMPLETE" : "COMPLETE";
  const openReturn = context.operation?.mode === "immediate" && !context.operation.received;
  return { ok: true, data: {
    orderCode: context.orderCode, orderDispatchId: id, orderDispatchStageCode: openReturn ? "RECEIPT" : "CLOSED", orderDispatchType: "REMISSION",
    ownerCompanyName: "Banasan", supplyOrderId: id, supplyOrderCreatedAt: "2026-12-10T07:20:00-05:00", supplyOrderCreatedBy: planner,
    farm: { code: "FR-018", name: "Finca El Retiro" },
    scheduling: { id: context.schedulingId, createdAt: "2026-12-10T08:18:00-05:00", createdBy: planner, driverName: "José Martínez" },
    milestones: [
      { movementType: "DISPATCH", movementId: `dispatch-${id}`, registeredAt: "2026-12-10T10:04:00-05:00", registeredBy: planner, validationStatus: "VALID", evidences: [], conciliation: { status: conciliationStatus, items: lines } },
      { movementType: "RECEIPT", movementId: `receipt-${id}`, registeredAt: context.receipt.registeredAt, registeredBy: actor, validationStatus: "VALID", evidences: [], conciliation: { status: conciliationStatus, items: lines } },
    ],
  } };
}

export async function getMaterialTraceabilitySchedulingAction(id) {
  const dispatchId = dispatchForScheduling(id);
  const context = dispatchId ? getReturnContext(dispatchId) : null;
  if (!context) return { ok: false, message: "No se encontró la programación consultada." };
  const openReturn = context.operation?.mode === "immediate" && !context.operation.received;
  return { ok: true, data: {
    id, createdAt: "2026-12-10T08:18:00-05:00", createdBy: planner.name, schedulingCreator: planner,
    driver: "1000345678", driverName: "José Martínez", vehicle: "TUL-458", transportCompanyId: "carrier-1", transportCompanyName: "Transportes del Caribe",
    weekId: 50, weekNumber: 50, year: 2026, tapeCode: "AZ", schedulingStageCode: openReturn ? "ACTIVE" : "CLOSED", traceabilityStatus: "DELIVERY_COMPLETED", traceabilityStatusName: "Entrega de materiales completada",
    firstDispatchAt: "2026-12-10T10:04:00-05:00", firstReceiptAt: "2026-12-10T14:12:00-05:00", lastReceiptAt: "2026-12-10T14:12:00-05:00", statusStartedAt: "2026-12-10T14:12:00-05:00",
    documents: [{ id: dispatchId, documentType: "REMISSION", farmCode: "FR-018", farmName: "Finca El Retiro", orderDispatchStageCode: openReturn ? "RECEIPT" : "CLOSED", traceabilityStatus: "DELIVERED", traceabilityStatusName: "Entrega realizada", dispatchOtpStatus: "VALID", receiptOtpStatus: "VALID", originWarehouseCode: "BG-01", originWarehouseName: "Bodega principal Banasan" }],
  } };
}
