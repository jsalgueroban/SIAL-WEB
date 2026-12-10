import type { ResponseApi } from "@global-types/api/response.api";

export interface MaterialTraceabilityPodActor {
  documentNumber?: string;
  id: string;
  name: string;
}

export interface MaterialTraceabilityPodEvidence {
  capturedAt: string;
  createdBy: MaterialTraceabilityPodActor;
  evidenceType: string;
  evidenceUrl: string;
  filename: string;
  id: string;
  mimeType: string;
}

export interface MaterialTraceabilityPodConciliationItem {
  differenceQuantity: string;
  materialCode: string;
  materialName: string;
  orderDispatchItemId: string;
  reportedQuantity: string;
  requestedQuantity: string;
  unitOfMeasureCode: string;
  unitOfMeasureName?: string;
  result?: "COMPLETE" | "QUANTITY_DIFFERENT" | "DIFFERENT_REFERENCE";
  observation?: string;
}

export interface MaterialTraceabilityPodConciliation {
  items: MaterialTraceabilityPodConciliationItem[];
  observation?: string;
  status: "COMPLETE" | "INCOMPLETE" | "NOT_DELIVERED";
}

export interface MaterialTraceabilityPodMilestone {
  conciliation?: MaterialTraceabilityPodConciliation;
  evidences: MaterialTraceabilityPodEvidence[];
  movementId?: string;
  movementType: "DISPATCH" | "RECEIPT";
  registeredAt?: string;
  registeredBy?: MaterialTraceabilityPodActor;
  validationStatus: "VALID" | "PENDING_VALIDATION";
}

export interface MaterialTraceabilityPod {
  farm?: { code: string; name: string | null };
  milestones: MaterialTraceabilityPodMilestone[];
  orderCode: string;
  orderDispatchId: string;
  orderDispatchStageCode: string;
  orderDispatchType: string;
  ownerCompanyName: string;
  supplyOrderCreatedAt: string;
  supplyOrderCreatedBy: MaterialTraceabilityPodActor;
  scheduling?: {
    id: string;
    createdAt?: string;
    createdBy: MaterialTraceabilityPodActor;
    driverName: string;
  };
  supplyOrderId: string;
}

export type MaterialTraceabilityPodResponse = ResponseApi<MaterialTraceabilityPod>;
