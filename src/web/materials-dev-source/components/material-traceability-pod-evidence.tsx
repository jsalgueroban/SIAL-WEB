"use client";

import {
  Button,
  Card,
  EvidenceViewer,
} from "@banasandev/banasan-ui";
import { getMaterialTraceabilityConciliationAlertsForMilestone } from "@features/supplies/material-traceability";
import type {
  MaterialTraceabilityConciliationAlert,
  MaterialTraceabilityPod,
  MaterialTraceabilityPodEvidenceItem,
  MaterialTraceabilityPodMilestone,
} from "@features/supplies/material-traceability";
import { useState, type ReactNode } from "react";
import styles from "./material-traceability-delivery.module.css";

function formatDateTime(value?: string): string {
  if (!value) return "Sin registro";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("es-CO", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    timeZone: "America/Bogota",
  });
}

function milestoneLabel(
  movementType: MaterialTraceabilityPodMilestone["movementType"],
): string {
  return movementType === "DISPATCH"
    ? "Salida de materiales"
    : "Recibido de materiales";
}

function actorLabel(actor?: { documentNumber?: string; name: string }): string {
  return actor
    ? [actor.name, actor.documentNumber].filter(Boolean).join(" · ")
    : "Sin responsable";
}

function evidenceLabel(evidence: MaterialTraceabilityPodEvidenceItem): string {
  return evidence.evidenceType.includes("OPTIONAL")
    ? "Foto adicional"
    : "Foto obligatoria";
}

function formatQuantity(value: string): string {
  const normalized = value.trim();
  const match = /^(-?)(\d+)(?:\.(\d{1,3}))?$/.exec(normalized);
  if (!match) return value;

  const [, sign, whole, fraction] = match;
  const groupedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${groupedWhole}${fraction ? `,${fraction}` : ""}`;
}

const documentTypes: Record<string, string> = {
  REMISSION: "Remisión",
  RESERVATION: "Reserva",
  RPT: "RTP",
};
function ConciliationNotice({
  alert,
}: {
  alert: MaterialTraceabilityConciliationAlert;
}) {
  return (
    <section
      id={alert.anchorId}
      tabIndex={-1}
      aria-labelledby={`${alert.anchorId}-title`}
      className="mt-4 min-w-0 rounded-(--radius-control) border border-(--color-border-subtle)"
    >
      <h4
        id={`${alert.anchorId}-title`}
        className={`m-0 border-b border-(--color-border-subtle) px-4 py-3 text-sm font-semibold ${alert.tone === "error" ? "text-(--color-error-text)" : "text-(--color-warning-text)"}`}
      >
        {alert.title}
      </h4>
      {alert.items.map((item) => <article key={item.orderDispatchItemId} className="min-w-0 border-b border-(--color-border-subtle) px-4 py-4 last:border-b-0">
        <h5 className="m-0 break-words text-sm font-semibold">{item.materialName}</h5>
        <p className="mb-0 mt-1 text-xs text-(--color-text-2)">{item.materialCode} · {item.unitOfMeasureCode}</p>
        <dl className={`${styles.facts} grid-cols-3!`}>
          {[["Solicitado", item.requestedQuantity], ["Reportado", item.reportedQuantity], ["Diferencia", item.differenceQuantity]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{formatQuantity(value)}</dd></div>)}
        </dl>
        <div className="min-w-0 border-t border-(--color-border-subtle) pt-3">
          <h6 className="mb-1 mt-0 text-xs font-semibold text-(--color-text-2)">Observación</h6>
          <p data-conciliation-observation className="m-0 whitespace-pre-wrap text-sm leading-6 text-(--color-text-2) [overflow-wrap:anywhere]">{item.observation?.trim() || "Sin observación registrada."}</p>
        </div>
      </article>)}
      {alert.legacyObservation?.trim() && <div className="min-w-0 border-t border-(--color-border-subtle) px-4 py-4">
        <h5 className="mb-1 mt-0 text-xs font-semibold text-(--color-text-2)">Observación general</h5>
        <p data-conciliation-observation className="m-0 whitespace-pre-wrap text-sm leading-6 text-(--color-text-2) [overflow-wrap:anywhere]">{alert.legacyObservation}</p>
      </div>}
    </section>
  );
}

function conciliationLabel(milestone?: MaterialTraceabilityPodMilestone) {
  if (!milestone?.registeredAt) return "Sin registro";
  switch (milestone.conciliation?.status) {
    case "COMPLETE":
      return "Sin diferencias";
    case "INCOMPLETE":
      return "Con diferencias";
    case "NOT_DELIVERED":
      return "No entregado";
    default:
      return "Pendiente";
  }
}

function MilestoneFacts({
  milestone,
}: {
  milestone: MaterialTraceabilityPodMilestone;
}) {
  const facts = [
    { label: "Registro", value: formatDateTime(milestone.registeredAt) },
    {
      label: "Responsable",
      value: milestone.registeredBy?.name ?? "Sin responsable",
    },
    {
      label: "Identificación",
      value: milestone.registeredBy?.documentNumber ?? "No disponible",
    },
    { label: "Conciliación", value: conciliationLabel(milestone) },
  ];
  return (
    <dl className={styles.facts}>
      {facts.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MilestonePhotos({
  milestone,
  orderDispatchId,
  labelOverride,
}: {
  milestone: MaterialTraceabilityPodMilestone;
  orderDispatchId: string;
  labelOverride?: string;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const selected =
    milestone.evidences.find((item) => item.id === selectedId) ??
    milestone.evidences[0];
  if (!selected)
    return (
      <p className="m-0 py-4 text-sm text-(--color-text-2)">
        Aún no hay fotografías registradas para este hito.
      </p>
    );
  const label = labelOverride ?? milestoneLabel(milestone.movementType);
  return (
    <div className={styles.photos} aria-label={`Evidencias de ${label}`}>
      <EvidenceViewer
        presentation="gallery"
        selectedKey={selected.id}
        onSelect={setSelectedId}
        onErrorCapture={(event) => {
          if (event.target instanceof HTMLImageElement)
            setFailedIds((current) => ({ ...current, [selected.id]: true }));
        }}
        items={milestone.evidences.map((evidence) => ({
          key: evidence.id,
          title: `${label} · ${evidenceLabel(evidence)}`,
          type: `Registrada por ${actorLabel(evidence.createdBy)}`,
          metadata: [
            {
              key: "captured",
              label: "Fecha de captura",
              value: formatDateTime(evidence.capturedAt),
            },
            {
              key: "status",
              label: "Estado",
              value:
                milestone.validationStatus === "VALID"
                  ? "POD válido"
                  : "Pendiente de validación",
            },
          ],
          imageSrc: `/api/material-traceability/${encodeURIComponent(orderDispatchId)}/evidences/${encodeURIComponent(evidence.id)}?attempt=${attempts[evidence.id] ?? 0}`,
          imageAlt: `${evidenceLabel(evidence)} de ${label}`,
        }))}
      />
      {failedIds[selected.id] ? (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center gap-3 text-sm"
        >
          <span>No fue posible cargar la evidencia.</span>
          <Button
            variant="outlined"
            onClick={() => {
              setFailedIds((current) => ({ ...current, [selected.id]: false }));
              setAttempts((current) => ({
                ...current,
                [selected.id]: (current[selected.id] ?? 0) + 1,
              }));
            }}
          >
            Reintentar evidencia
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function MaterialTraceabilityPodEvidence({
  pod,
  onSelectScheduling,
  receiptDetails,
}: {
  pod: MaterialTraceabilityPod;
  onSelectScheduling?: (id: string) => void;
  receiptDetails?: ReactNode;
}) {
  const stages: MaterialTraceabilityPodMilestone["movementType"][] = [
    "DISPATCH",
    "RECEIPT",
  ];
  return (
    <Card className="min-w-0 overflow-hidden border border-(--color-border-subtle) bg-(--color-surface) p-0! shadow-none">
      <header className="border-b border-(--color-border-subtle) px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-lg font-semibold">
            Documento {pod.orderDispatchId} ·{" "}
            {documentTypes[pod.orderDispatchType] ?? pod.orderDispatchType}
          </h2>
          {pod.scheduling ? (
            <Button
              variant="filled"
              disabled={!onSelectScheduling}
              onClick={() => {
                if (pod.scheduling) onSelectScheduling?.(pod.scheduling.id);
              }}
            >
              Ver programación de materiales
            </Button>
          ) : null}
        </div>
        <dl className={styles.documentFacts}>
          <div>
            <dt>Pedido</dt>
            <dd>{pod.orderCode}</dd>
          </div>
          <div>
            <dt>Finca</dt>
            <dd>
              {pod.farm
                ? `${pod.farm.code} · ${pod.farm.name ?? "Sin nombre"}`
                : "Sin finca"}
            </dd>
          </div>
          <div>
            <dt>Empresa</dt>
            <dd>{pod.ownerCompanyName}</dd>
          </div>
          <div>
            <dt>Programación</dt>
            <dd>{pod.scheduling?.id ?? "Sin programación"}</dd>
          </div>
        </dl>
      </header>
      <div>
        <ol
          className={styles.columns}
          aria-label="Salida y recibido de materiales"
        >
          {stages.map((type) => {
            const milestone = pod.milestones.find(
              (item) => item.movementType === type,
            ) ?? {
              movementType: type,
              evidences: [],
              validationStatus: "PENDING_VALIDATION" as const,
            };
            const alerts =
              getMaterialTraceabilityConciliationAlertsForMilestone(milestone);
            return (
              <li
                key={type}
                className={styles.milestone}
                data-delivery-milestone={type}
              >
                <div className={styles.milestoneHeading}>
                  <h3>{milestoneLabel(type)}</h3>
                  <span className="text-xs text-(--color-text-2)">
                    {!milestone.registeredAt
                      ? "Sin registro"
                      : milestone.validationStatus === "VALID"
                        ? "POD válido"
                        : "Pendiente de validación"}
                  </span>
                </div>
                <MilestoneFacts milestone={milestone} />
                <MilestonePhotos
                  milestone={milestone}
                  orderDispatchId={pod.orderDispatchId}
                />
                {alerts.map((alert) => (
                  <ConciliationNotice key={alert.anchorId} alert={alert} />
                ))}
              </li>
            );
          })}
        </ol>
        {receiptDetails}
      </div>
    </Card>
  );
}
