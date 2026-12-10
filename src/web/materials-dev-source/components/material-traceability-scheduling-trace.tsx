"use client";

import {
  Button,
  CalendarIcon,
  Card,
  FlowBranchesIcon,
  Notice,
  TruckIcon,
} from "@banasandev/banasan-ui";
import {
  getMaterialTraceabilitySchedulingAction,
  traceabilityRequest,
  MaterialTraceabilityProgressCard,
  type MaterialSchedulingTraceability,
  type MaterialTraceabilityRoute,
  type MaterialTraceabilityStage,
  type MaterialTraceabilityStageDefinition,
} from "@features/supplies/material-traceability";
import { useQueryParams } from "@hooks/useQueryParams";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { MaterialDeliveryBoxIcon } from "./material-delivery-box-icon";
import { MaterialTraceabilityQueryEmptyState } from "./material-traceability-query-empty-state";
import { getSchedulingReturnFollowUp } from "../../materials-return-model.js";

const schedulingIconMotionStyle = {
  "--bui-icon-duration": "1.3s",
} as CSSProperties;

const schedulingStages: MaterialTraceabilityStageDefinition[] = [
  {
    code: "TRANSPORT_SCHEDULED",
    label: "Programado",
    renderIcon: (size, animate, loop = animate) => (
      <CalendarIcon
        size={size}
        animation="schedule"
        animate={animate}
        loop={loop}
        animateOnTap
        style={schedulingIconMotionStyle}
      />
    ),
  },
  {
    code: "IN_TRANSIT",
    label: "En tránsito",
    renderIcon: (size, animate, loop = animate) => (
      <TruckIcon
        size={size}
        animation="drive"
        animate={animate}
        loop={loop}
        animateOnTap
        style={schedulingIconMotionStyle}
      />
    ),
  },
  {
    code: "PARTIALLY_DELIVERED",
    label: "Parcialmente entregado",
    renderIcon: (size, animate, loop = animate) => (
      <FlowBranchesIcon
        size={size}
        animation="route"
        animate={animate}
        loop={loop}
        animateOnTap
        style={schedulingIconMotionStyle}
      />
    ),
  },
  {
    code: "DELIVERED",
    label: "Entrega completada",
    renderIcon: (size, animate) => (
      <MaterialDeliveryBoxIcon size={size} animate={animate} />
    ),
  },
];

const schedulingStageByStatus: Record<
  MaterialSchedulingTraceability["traceabilityStatus"],
  MaterialTraceabilityStage
> = {
  PROGRAMMED: "TRANSPORT_SCHEDULED",
  IN_TRANSIT: "IN_TRANSIT",
  PARTIALLY_DELIVERED: "PARTIALLY_DELIVERED",
  DELIVERY_COMPLETED: "DELIVERED",
};

const documentTypeLabel: Record<string, string> = {
  BOOKING: "Reserva",
  REMISSION: "Remisión",
  RPT: "RTP",
};

function SchedulingDocuments({
  documents,
  onSelect,
}: {
  documents: MaterialSchedulingTraceability["documents"];
  onSelect: (documentId: string) => void;
}) {
  return (
    <Card className="border border-(--color-border-subtle) bg-(--color-surface) p-5! shadow-none">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="m-0 text-lg font-semibold text-(--color-text)">
            Documentos de la programación
          </h3>
          <p className="mt-1 mb-0 text-sm text-(--color-text-2)">
            Consulta el recorrido y las evidencias de cada documento.
          </p>
        </div>
        <span className="text-sm text-(--color-text-2)">
          {documents.length}{" "}
          {documents.length === 1 ? "documento" : "documentos"}
        </span>
      </div>
      {documents.length ? (
        <ul
          className="m-0 list-none p-0"
          aria-label="Documentos asociados a la programación"
        >
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex flex-col gap-4 border-b border-(--color-border-subtle) py-4 last:border-b-0 md:flex-row md:items-center"
            >
              <dl className="m-0 grid min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-[.7fr_.7fr_2fr_1fr]">
                <div>
                  <dt className="text-xs text-(--color-text-2)">Documento</dt>
                  <dd className="m-0 mt-1 text-sm font-semibold">
                    {document.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-(--color-text-2)">Tipo</dt>
                  <dd className="m-0 mt-1 text-sm">
                    {documentTypeLabel[document.documentType] ??
                      document.documentType}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-(--color-text-2)">Finca</dt>
                  <dd className="m-0 mt-1 break-words text-sm">
                    {document.farmCode} · {document.farmName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-(--color-text-2)">Estado</dt>
                  <dd className="m-0 mt-1 text-sm">
                    {document.traceabilityStatusName}
                  </dd>
                </div>
              </dl>
              <Button
                variant="outlined"
                aria-label={`Ver trazabilidad del documento ${document.id}`}
                onClick={() => onSelect(document.id)}
              >
                Ver trazabilidad
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 py-4 text-sm text-(--color-text-2)">
          No hay documentos asociados a esta programación.
        </p>
      )}
    </Card>
  );
}

function getOriginWarehouseLocation(
  documents: MaterialSchedulingTraceability["documents"],
): string {
  const names = new Set<string>();
  for (const document of documents) {
    const name =
      document.originWarehouseName?.trim() ||
      document.originWarehouseCode?.trim();
    if (name) names.add(name);
  }
  return [...names].join(" · ") || "Bodega no disponible";
}

function toSchedulingRoute(
  traceability: MaterialSchedulingTraceability,
): MaterialTraceabilityRoute {
  const completedDocuments = traceability.documents.filter(
    (document) => document.traceabilityStatus === "DELIVERED",
  ).length;
  const receivedDocuments = traceability.documents.filter(
    (document) =>
      document.traceabilityStatus === "IN_TRANSIT" ||
      document.traceabilityStatus === "DELIVERED",
  ).length;
  const totalDocuments = traceability.documents.length;
  const originWarehouseLocation = getOriginWarehouseLocation(
    traceability.documents,
  );
  const currentStage = schedulingStageByStatus[traceability.traceabilityStatus];
  const journey: MaterialTraceabilityRoute["journey"] = {
    TRANSPORT_SCHEDULED: { startedAt: traceability.createdAt },
    ...(traceability.firstDispatchAt
      ? {
          IN_TRANSIT: {
            startedAt: traceability.firstDispatchAt,
            completedAt: traceability.firstReceiptAt,
          },
        }
      : {}),
    ...(traceability.firstReceiptAt
      ? {
          PARTIALLY_DELIVERED: {
            startedAt: traceability.firstReceiptAt,
            ...(traceability.traceabilityStatus === "DELIVERY_COMPLETED" &&
            traceability.lastReceiptAt
              ? { completedAt: traceability.lastReceiptAt }
              : {}),
          },
        }
      : {}),
    ...(traceability.lastReceiptAt
      ? { DELIVERED: { startedAt: traceability.lastReceiptAt } }
      : {}),
  };
  const transportSummary = `${
    traceability.traceabilityStatus === "PROGRAMMED"
      ? "Semana programada"
      : "Semana operativa"
  } ${traceability.weekNumber}/${traceability.year}`;
  const schedulingCreator = [
    traceability.schedulingCreator.name,
    traceability.schedulingCreator.documentNumber,
  ]
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
    .join(" · ");
  const nextCondition =
    traceability.traceabilityStatus === "DELIVERY_COMPLETED"
      ? "COMPLETADO"
      : traceability.traceabilityStatus === "PARTIALLY_DELIVERED"
        ? `Entregar ${totalDocuments - completedDocuments} documento(s) restante(s)`
        : traceability.traceabilityStatus === "IN_TRANSIT"
          ? "Registrar la entrega del primer documento"
          : "Registrar el recibido del primer documento";

  return {
    code: traceability.id,
    stage: currentStage,
    visibleStages: schedulingStages.map((stage) => stage.code),
    currentStatus: {
      responsible: schedulingCreator || "Usuario no disponible",
      description: `${traceability.traceabilityStatusName}. ${transportSummary}.`,
      latestUpdate: traceability.statusStartedAt,
      nextCondition,
    },
    journey,
    stageDetails: {
      AVAILABLE: {
        description:
          "No aplica para la trazabilidad consolidada de una programación.",
        responsible: schedulingCreator || "Usuario no disponible",
        location: originWarehouseLocation,
        evidence: "No aplica",
      },
      TRANSPORT_SCHEDULED: {
        description: `La programación está asociada a ${totalDocuments} documento(s) y espera su primer recibido de materiales.`,
        responsible: schedulingCreator || "Usuario no disponible",
        location: originWarehouseLocation,
        evidence: "OTP por documento",
      },
      IN_TRANSIT: {
        description: `${receivedDocuments}/${totalDocuments} documento(s) registraron recibido de materiales.`,
        responsible: schedulingCreator || "Usuario no disponible",
        location: "En ruta",
        evidence: "OTP por documento",
      },
      PARTIALLY_DELIVERED: {
        description: `${completedDocuments}/${totalDocuments} documento(s) fueron entregados; todavía hay entregas pendientes.`,
        responsible: schedulingCreator || "Usuario no disponible",
        location: "En ruta",
        evidence: "OTP por documento",
      },
      DELIVERED: {
        description: `Los ${totalDocuments} documento(s) asociados completaron su entrega.`,
        responsible: schedulingCreator || "Usuario no disponible",
        location: "Fincas destino",
        evidence: "OTP validados",
      },
    },
  };
}

export function MaterialTraceabilitySchedulingTrace() {
  const { params, setParams } = useQueryParams();
  const queryScheduling = params.get("programacion") ?? "";
  const normalizedQuery = queryScheduling.trim();
  const [traceability, setTraceability] =
    useState<MaterialSchedulingTraceability>();
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const route = traceability ? toSchedulingRoute(traceability) : undefined;

  useEffect(() => {
    if (!normalizedQuery) {
      setTraceability(undefined);
      setError(undefined);
      setIsLoading(false);
      return;
    }

    let active = true;
    setTraceability(undefined);
    setIsLoading(true);
    setError(undefined);
    void traceabilityRequest(
      getMaterialTraceabilitySchedulingAction(normalizedQuery),
    )
      .then((response) => {
        if (!active) return;
        setTraceability(response.data);
        setError(
          response.ok && response.data
            ? undefined
            : (response.message ?? "No fue posible consultar la programación."),
        );
      })
      .catch(
        () => active && setError("No fue posible consultar la programación."),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, [normalizedQuery]);

  function selectDocument(documentId: string) {
    setParams({
      despacho: documentId,
      programacion: undefined,
      vista: "documento",
    });
  }

  return (
    <div className="grid w-full min-w-0 gap-5">
      {error ? <Notice variant="error">{error}</Notice> : null}
      {isLoading ? (
        <Notice variant="info">Consultando programación...</Notice>
      ) : null}
      {route ? (
        <MaterialTraceabilityProgressCard
          route={route}
          stages={schedulingStages}
          subjectLabel="Programación"
          followUp={getSchedulingReturnFollowUp(normalizedQuery)}
        />
      ) : null}
      {traceability ? (
        <SchedulingDocuments
          documents={traceability.documents}
          onSelect={selectDocument}
        />
      ) : null}
      {!traceability && !isLoading ? (
        <MaterialTraceabilityQueryEmptyState
          hasQuery={Boolean(normalizedQuery)}
          idleDescription="Ingresa el identificador de la programación para consultar su recorrido consolidado."
          stepCount={schedulingStages.length}
        />
      ) : null}
    </div>
  );
}
