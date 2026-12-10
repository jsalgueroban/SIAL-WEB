/**
 * Modelo de presentación que el loader futuro debe construir desde el contrato
 * confirmado de trazabilidad. No representa un DTO ni un contrato HTTP.
 */
export type MaterialTraceabilityStage =
  | "AVAILABLE"
  | "TRANSPORT_SCHEDULED"
  | "IN_TRANSIT"
  | "PARTIALLY_DELIVERED"
  | "DELIVERED";

export type MaterialTraceabilityDocumentType = "REMISIÓN" | "RESERVA" | "RTP";
export type MaterialTraceabilitySuborderStatus =
  | "PENDIENTE"
  | "PROGRAMADO"
  | "EN TRÁNSITO"
  | "ENTREGADO";

export interface MaterialTraceabilitySuborder {
  code: string;
  status: MaterialTraceabilitySuborderStatus;
}

export interface MaterialTraceabilityDocument {
  code: string;
  type: MaterialTraceabilityDocumentType;
  suborders: MaterialTraceabilitySuborder[];
}

export interface MaterialTraceabilityMaterial {
  code: string;
  name: string;
  requestedQuantity: number;
}

export interface MaterialTraceabilityJourneyPoint {
  startedAt?: string;
  completedAt?: string;
}

export interface MaterialTraceabilityStageDetail {
  description: string;
  responsible: string;
  location: string;
  evidence: string;
}

export interface MaterialTraceabilityRoute {
  code: string;
  stage: MaterialTraceabilityStage;
  currentStatus: {
    responsible: string;
    duration?: string;
    description: string;
    latestUpdate: string;
    nextCondition: string;
  };
  journey: Partial<Record<MaterialTraceabilityStage, MaterialTraceabilityJourneyPoint>>;
  stageDetails: Record<MaterialTraceabilityStage, MaterialTraceabilityStageDetail>;
  /** A POD does not persist partial deliveries, so it omits that UI-only step. */
  visibleStages?: MaterialTraceabilityStage[];
}

export interface MaterialTraceabilityOrder extends MaterialTraceabilityRoute {
  destination: string;
  origin: string;
  materials: MaterialTraceabilityMaterial[];
  documents: MaterialTraceabilityDocument[];
}
