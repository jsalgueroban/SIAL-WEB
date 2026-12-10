import type { ResponseApi } from "@global-types/api/response.api";

export type MaterialSchedulingTraceabilityStatus =
  | "PROGRAMMED"
  | "IN_TRANSIT"
  | "PARTIALLY_DELIVERED"
  | "DELIVERY_COMPLETED";

export type MaterialSchedulingDocumentTraceabilityStatus =
  | "AVAILABLE"
  | "TRANSPORT_SCHEDULED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "UNKNOWN";

export interface MaterialSchedulingTraceabilityDocument {
  dispatchOtpStatus: "VALID" | "PENDING_VALIDATION";
  documentType: string;
  farmCode: string;
  farmName: string;
  id: string;
  originWarehouseCode?: string;
  originWarehouseName?: string;
  orderDispatchStageCode: string;
  receiptOtpStatus: "VALID" | "PENDING_VALIDATION";
  traceabilityStatus: MaterialSchedulingDocumentTraceabilityStatus;
  traceabilityStatusName: string;
}

export interface MaterialSchedulingTraceability {
  createdAt: string;
  createdBy: string;
  documents: MaterialSchedulingTraceabilityDocument[];
  driver: string;
  driverName: string;
  id: string;
  firstDispatchAt?: string;
  firstReceiptAt?: string;
  lastReceiptAt?: string;
  schedulingCreator: {
    id: string;
    name: string;
    documentNumber?: string;
  };
  schedulingStageCode: string;
  statusStartedAt: string;
  tapeCode: string;
  traceabilityStatus: MaterialSchedulingTraceabilityStatus;
  traceabilityStatusName: string;
  transportCompanyId: string;
  transportCompanyName: string;
  vehicle: string;
  weekId: number;
  weekNumber: number;
  year: number;
}

export type MaterialSchedulingTraceabilityResponse = ResponseApi<MaterialSchedulingTraceability>;
