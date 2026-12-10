"use client";

import {
  Card,
  CalendarIcon,
  DocumentListIcon,
  FlowBranchesIcon,
  TruckIcon,
  WarningTriangleIcon,
} from "@banasandev/banasan-ui";
import {
  useJourneyVehicle,
  useTraceJourney,
} from "@features/supplies/material-traceability";
import type {
  MaterialTraceabilityConciliationAlert,
  MaterialTraceabilityJourneyPoint,
  MaterialTraceabilityRoute,
  MaterialTraceabilityStage,
} from "@features/supplies/material-traceability";
import { formatDate } from "@utils/helpers";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useState } from "react";
import styles from "./material-traceability-motion.module.css";
import { MaterialDeliveryBoxIcon } from "./material-delivery-box-icon";

export interface MaterialTraceabilityStageDefinition {
  code: MaterialTraceabilityStage;
  label: string;
  renderIcon: (size: number, animate?: boolean, loop?: boolean) => ReactNode;
}

// Ajusta este valor para graduar en un solo lugar las animaciones de la trazabilidad.
const TRACEABILITY_ICON_DURATION = "1.3s";
const TRACEABILITY_INTERACTION_DURATION = "180ms";
const TRACEABILITY_PROGRESS_DURATION = "620ms";
const traceabilityIconMotionStyle = {
  "--bui-icon-duration": TRACEABILITY_ICON_DURATION,
} as CSSProperties;
const traceabilityInteractionStyle = {
  transitionDuration: TRACEABILITY_INTERACTION_DURATION,
} as CSSProperties;
const journeyDetailClassName = [
  "mt-5 rounded-(--radius-control) border border-(--color-border-subtle)",
  "bg-(--color-surface) px-5 py-4 text-left",
  "shadow-[0_1px_2px_color-mix(in_srgb,var(--color-text)_5%,transparent)]",
].join(" ");
const journeyStageButtonBaseClassName = [
  "grid size-14 place-items-center rounded-full border-2",
  "transition-[transform,box-shadow] motion-reduce:transition-none active:scale-[.97]",
].join(" ");
const currentStatusIconClassName = [
  "grid size-[72px] shrink-0 place-items-center rounded-full",
  "bg-(--trace-current-color) text-white",
  "shadow-[0_0_0_8px_color-mix(in_srgb,var(--trace-current-color)_12%,transparent)]",
].join(" ");

const defaultTraceStages: MaterialTraceabilityStageDefinition[] = [
  {
    code: "AVAILABLE",
    label: "Disponible",
    renderIcon: (size, animate, loop = animate) => (
      <DocumentListIcon
        size={size}
        animation="document"
        animate={animate}
        loop={loop}
        animateOnTap
        style={traceabilityIconMotionStyle}
      />
    ),
  },
  {
    code: "TRANSPORT_SCHEDULED",
    label: "Transporte programado",
    renderIcon: (size, animate, loop = animate) => (
      <CalendarIcon
        size={size}
        animation="schedule"
        animate={animate}
        loop={loop}
        animateOnTap
        style={traceabilityIconMotionStyle}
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
        style={traceabilityIconMotionStyle}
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
        style={traceabilityIconMotionStyle}
      />
    ),
  },
  {
    code: "DELIVERED",
    label: "Entrega realizada",
    renderIcon: (size, animate) => (
      <MaterialDeliveryBoxIcon size={size} animate={animate} />
    ),
  },
];

function formatJourneyTime(value: string | undefined): string {
  return value
    ? formatDate(value, "America/Bogota") || "Pendiente"
    : "Pendiente";
}

function formatElapsedDuration(
  startedAt: string | undefined,
  now: number,
): string | undefined {
  if (!startedAt) return undefined;

  const startedAtTimestamp = Date.parse(startedAt);
  if (!Number.isFinite(startedAtTimestamp)) return undefined;

  const elapsedMinutes = Math.max(
    0,
    Math.floor((now - startedAtTimestamp) / 60_000),
  );
  if (elapsedMinutes === 0) return "Menos de 1 minuto";

  const days = Math.floor(elapsedMinutes / 1_440);
  const hours = Math.floor((elapsedMinutes % 1_440) / 60);
  const minutes = elapsedMinutes % 60;
  const parts = [
    days > 0 ? `${days} ${days === 1 ? "día" : "días"}` : undefined,
    hours > 0 ? `${hours} h` : undefined,
    minutes > 0 ? `${minutes} min` : undefined,
  ].filter((part): part is string => Boolean(part));

  return parts.join(" ");
}

function JourneyDetail({
  route,
  stage,
  stages,
}: {
  route: MaterialTraceabilityRoute;
  stage: MaterialTraceabilityStage;
  stages: MaterialTraceabilityStageDefinition[];
}) {
  const selectedStage =
    stages.find((traceStage) => traceStage.code === stage) ?? stages[0];
  const detail = route.stageDetails[stage];

  return (
    <section className={journeyDetailClassName}>
      <h4 className="m-0 text-base font-semibold text-(--color-text)">
        {selectedStage.label}
      </h4>
      <p className="mt-2 mb-0 text-sm leading-6 text-(--color-text-2)">
        {detail.description}
      </p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs font-semibold text-(--color-text-2)">
            Responsable
          </dt>
          <dd className="mt-1 text-sm font-semibold text-(--color-text)">
            {detail.responsible}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-(--color-text-2)">
            Ubicación
          </dt>
          <dd className="mt-1 text-sm font-semibold text-(--color-text)">
            {detail.location}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-(--color-text-2)">
            Evidencia
          </dt>
          <dd className="mt-1 text-sm font-semibold text-(--color-text)">
            {detail.evidence}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function JourneyTimes({
  stage,
  point,
  isCurrent,
}: {
  stage: MaterialTraceabilityStage;
  point?: MaterialTraceabilityJourneyPoint;
  isCurrent: boolean;
}) {
  const end =
    point?.completedAt ??
    (isCurrent && stage === "DELIVERED" ? point?.startedAt : undefined);
  return (
    <>
      <span className={styles.timeRow}>
        <b>INICIO</b>
        <span>{formatJourneyTime(point?.startedAt)}</span>
      </span>
      <span className={styles.timeRow}>
        <b>FIN</b>
        <span>
          {end ? formatJourneyTime(end) : isCurrent ? "En curso" : "Pendiente"}
        </span>
      </span>
    </>
  );
}

function JourneyStageButton({
  stage,
  isComplete,
  isCurrent,
  isSelected,
  onSelect,
  detailId,
}: {
  stage: MaterialTraceabilityStageDefinition;
  isComplete: boolean;
  isCurrent: boolean;
  isSelected: boolean;
  onSelect: (stage: MaterialTraceabilityStage) => void;
  detailId: string;
}) {
  const stageToneClassName = isComplete
    ? "bg-(--color-success-main) text-white"
    : isCurrent
      ? "bg-(--trace-current-color) text-white shadow-[0_0_0_6px_color-mix(in_srgb,var(--trace-current-color)_14%,transparent)]"
      : "bg-(--color-soft-surface) text-(--color-text-2)";

  return (
    <button
      type="button"
      onClick={() => onSelect(stage.code)}
      data-journey-stage={stage.code}
      data-state={isCurrent ? "current" : isComplete ? "completed" : "pending"}
      aria-current={isCurrent ? "step" : undefined}
      aria-pressed={isSelected}
      aria-controls={detailId}
      onKeyDown={(event) => {
        const offsets: Record<string, number> = {
          ArrowLeft: -1,
          ArrowRight: 1,
          Home: -Infinity,
          End: Infinity,
        };
        const offset = offsets[event.key];
        if (offset === undefined) return;
        event.preventDefault();
        const buttons = Array.from(
          event.currentTarget
            .closest("ol")
            ?.querySelectorAll<HTMLButtonElement>("[data-journey-stage]") ?? [],
        );
        const index = buttons.indexOf(event.currentTarget);
        const next =
          buttons[Math.max(0, Math.min(buttons.length - 1, index + offset))];
        next?.focus();
        next?.click();
      }}
      aria-label={`Ver resumen de ${stage.label}`}
      style={traceabilityInteractionStyle}
      className={[
        journeyStageButtonBaseClassName,
        styles.stageButton,
        stageToneClassName,
        isSelected && !isCurrent
          ? "ring-2 ring-(--color-primary-500) ring-offset-2 ring-offset-(--color-surface)"
          : "",
      ].join(" ")}
    >
      <span key={`${stage.code}-${isSelected}`}>
        {stage.renderIcon(
          25,
          isSelected || (isCurrent && stage.code !== "DELIVERED"),
          isCurrent && stage.code !== "DELIVERED",
        )}
      </span>
    </button>
  );
}

function TraceJourneyStage({
  index,
  stage,
  currentIndex,
  selectedStage,
  point,
  onSelect,
  detailId,
  conciliationAlerts,
  onOpenConciliation,
  onShowConciliationTooltip,
  onHideConciliationTooltip,
}: {
  index: number;
  stage: MaterialTraceabilityStageDefinition;
  currentIndex: number;
  selectedStage: MaterialTraceabilityStage;
  point?: MaterialTraceabilityJourneyPoint;
  onSelect: (stage: MaterialTraceabilityStage) => void;
  detailId: string;
  conciliationAlerts: MaterialTraceabilityConciliationAlert[];
  onOpenConciliation: (alert: MaterialTraceabilityConciliationAlert) => void;
  onShowConciliationTooltip: (
    alert: MaterialTraceabilityConciliationAlert,
    target: HTMLButtonElement,
  ) => void;
  onHideConciliationTooltip: () => void;
}) {
  const isComplete = index < currentIndex;
  const isCurrent = index === currentIndex;
  const isSelected = stage.code === selectedStage;

  return (
    <li
      className="relative z-10 grid min-w-0 justify-items-center gap-2 px-2 text-center"
      style={{ "--trace-stage-index": index } as CSSProperties}
    >
      <span
        aria-hidden={!isCurrent}
        className={[
          "inline-flex h-4 items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white",
          isCurrent ? "bg-(--trace-current-color)" : "invisible",
        ].join(" ")}
      >
        {isCurrent ? "ACTUAL" : null}
      </span>
      <div className="relative">
        <JourneyStageButton
          stage={stage}
          isComplete={isComplete}
          isCurrent={isCurrent}
          isSelected={isSelected}
          onSelect={onSelect}
          detailId={detailId}
        />
        {conciliationAlerts.length > 0 ? (
          <span className="absolute -top-3 -right-4 z-20 flex flex-col gap-1">
            {conciliationAlerts.map((conciliationAlert) => (
              <button
                type="button"
                key={conciliationAlert.anchorId}
                aria-label={conciliationAlert.tooltip}
                onClick={() => {
                  onHideConciliationTooltip();
                  onOpenConciliation(conciliationAlert);
                }}
                onMouseEnter={(event) =>
                  onShowConciliationTooltip(
                    conciliationAlert,
                    event.currentTarget,
                  )
                }
                onMouseLeave={onHideConciliationTooltip}
                onFocus={(event) =>
                  onShowConciliationTooltip(
                    conciliationAlert,
                    event.currentTarget,
                  )
                }
                onBlur={onHideConciliationTooltip}
                className={[
                  "grid size-6 shrink-0 place-items-center rounded-full border p-0 leading-none",
                  "transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary-500)",
                  conciliationAlert.tone === "error"
                    ? "border-(--color-error-main) bg-(--color-error-bg) text-(--color-error-main) shadow-[0_2px_6px_color-mix(in_srgb,var(--color-error-main)_24%,transparent)]"
                    : [
                        "border-(--color-warning-main) bg-(--color-warning-bg)",
                        "text-(--color-warning-text)",
                        "shadow-[0_2px_6px_color-mix(in_srgb,var(--color-warning-main)_28%,transparent)]",
                      ].join(" "),
                ].join(" ")}
              >
                <WarningTriangleIcon
                  aria-hidden="true"
                  className="block"
                  size={16}
                />
              </button>
            ))}
          </span>
        ) : null}
      </div>
      <strong
        className={`${styles.stageLabel} ${isCurrent ? "text-(--trace-current-color)" : "text-(--color-text)"}`}
      >
        {stage.label}
      </strong>
      <span className={styles.times}>
        <JourneyTimes stage={stage.code} point={point} isCurrent={isCurrent} />
      </span>
    </li>
  );
}

function getJourneyPoint(
  route: MaterialTraceabilityRoute,
  stages: MaterialTraceabilityStageDefinition[],
  index: number,
  currentIndex: number,
): MaterialTraceabilityJourneyPoint | undefined {
  if (index > currentIndex) return undefined;
  const point = route.journey[stages[index].code];
  const nextStage = stages[index + 1];
  return {
    ...point,
    completedAt:
      point?.completedAt ??
      (index < currentIndex && nextStage
        ? route.journey[nextStage.code]?.startedAt
        : undefined),
  };
}

function JourneyVehicle({
  motion,
  stages,
  currentIndex,
  stage,
}: {
  motion: ReturnType<typeof useJourneyVehicle>;
  stages: MaterialTraceabilityStageDefinition[];
  currentIndex: number;
  stage: MaterialTraceabilityStage;
}) {
  const arrived = !motion.moving && motion.index === currentIndex;
  const delivered = arrived && stage === "DELIVERED";
  const process = stages[motion.index];
  const driving = process.code === "IN_TRANSIT";
  return (
    <span
      aria-hidden="true"
      data-journey-vehicle="true"
      data-position={motion.index}
      data-process={process.code}
      data-moving={motion.moving ? "true" : "false"}
      data-driving={driving ? "true" : undefined}
      data-delivered={delivered ? "true" : undefined}
      className={styles.vehicle}
      style={{
        left: `${((motion.index + 0.5) / stages.length) * 100}%`,
        transitionDuration: motion.ready
          ? TRACEABILITY_PROGRESS_DURATION
          : "0ms",
      }}
    >
      <span key={process.code} className={styles.processIcon}>
        {delivered ? (
          <MaterialDeliveryBoxIcon size={27} animate />
        ) : (
          process.renderIcon(25, !motion.moving, driving)
        )}
      </span>
    </span>
  );
}

function TraceJourney({
  route,
  stages,
  subjectLabel,
  conciliationAlerts,
}: {
  route: MaterialTraceabilityRoute;
  stages: MaterialTraceabilityStageDefinition[];
  subjectLabel: string;
  conciliationAlerts: MaterialTraceabilityConciliationAlert[];
}) {
  const detailId = useId();
  const [direction, setDirection] = useState(1);
  const currentIndex = stages.findIndex((stage) => stage.code === route.stage);
  const motion = useJourneyVehicle(
    `${route.code}:${stages.map((stage) => stage.code).join(",")}`,
    currentIndex,
  );
  const progress = motion.index / Math.max(stages.length - 1, 1);
  const lineInset = 100 / (stages.length * 2);
  const lineWidth = 100 - lineInset * 2;
  const {
    activeConciliationTooltip,
    hideConciliationTooltip,
    openConciliationAlert,
    selectedStage,
    setSelectedStage,
    showConciliationTooltip,
  } = useTraceJourney(route);
  const selectedIndex = stages.findIndex(
    (stage) => stage.code === selectedStage,
  );
  function selectStage(stage: MaterialTraceabilityStage) {
    const nextIndex = stages.findIndex((item) => item.code === stage);
    setDirection(nextIndex < selectedIndex ? -1 : 1);
    setSelectedStage(stage);
  }
  useEffect(() => {
    const scroller = document.getElementById(detailId + "-steps");
    const visibleStage =
      motion.moving && selectedStage === route.stage
        ? stages[motion.index]?.code
        : selectedStage;
    const button = scroller?.querySelector<HTMLButtonElement>(
      `[data-journey-stage="${visibleStage}"]`,
    );
    if (!scroller || !button) return;
    const container = scroller.getBoundingClientRect();
    const target = button.getBoundingClientRect();
    if (target.left < container.left || target.right > container.right) {
      scroller.scrollTo({
        left:
          scroller.scrollLeft +
          target.left -
          container.left -
          container.width / 2 +
          target.width / 2,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }, [
    detailId,
    selectedStage,
    motion.index,
    motion.moving,
    route.stage,
    stages,
  ]);

  return (
    <section className="border-t border-(--color-border-subtle) px-6 py-6 text-left">
      <span className="text-sm text-(--color-text-2)">
        {subjectLabel} {route.code}
      </span>
      <div id={detailId + "-steps"} className="mt-3 overflow-x-auto px-1 pb-3">
        <ol
          className="relative grid min-w-[720px]"
          style={{
            gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
          }}
          aria-label={`Ruta operativa de ${route.code}`}
        >
          <span
            aria-hidden="true"
            className="absolute top-[50px] h-1 rounded-full bg-(--color-border-subtle)"
            style={{ left: `${lineInset}%`, right: `${lineInset}%` }}
          />
          <span
            aria-hidden="true"
            className={`${styles.progress} absolute top-[50px] h-1 rounded-full transition-[width] duration-700 motion-reduce:transition-none`}
            style={{
              left: `${lineInset}%`,
              width: `${progress * lineWidth}%`,
              backgroundColor: "var(--trace-current-color)",
              backgroundImage:
                route.stage === "DELIVERED"
                  ? "none"
                  : "linear-gradient(90deg, var(--color-success-main), var(--color-primary-500))",
              transitionDuration: motion.ready
                ? TRACEABILITY_PROGRESS_DURATION
                : "0ms",
            }}
          />
          <JourneyVehicle
            motion={motion}
            stages={stages}
            currentIndex={currentIndex}
            stage={route.stage}
          />
          {stages.map((stage, index) => (
            <TraceJourneyStage
              key={stage.code}
              index={index}
              stage={stage}
              currentIndex={currentIndex}
              selectedStage={selectedStage}
              point={getJourneyPoint(route, stages, index, currentIndex)}
              onSelect={selectStage}
              detailId={detailId}
              conciliationAlerts={conciliationAlerts.filter(
                (alert) => alert.stage === stage.code,
              )}
              onOpenConciliation={openConciliationAlert}
              onShowConciliationTooltip={showConciliationTooltip}
              onHideConciliationTooltip={hideConciliationTooltip}
            />
          ))}
        </ol>
      </div>
      <div id={detailId} aria-live="polite" aria-atomic="true">
        <div
          key={selectedStage}
          className={styles.detail}
          style={{ "--trace-direction": direction } as CSSProperties}
        >
          <JourneyDetail route={route} stage={selectedStage} stages={stages} />
        </div>
      </div>
      {activeConciliationTooltip ? (
        <div
          role="tooltip"
          className={[
            "pointer-events-none fixed z-[100] w-60 -translate-x-1/2 -translate-y-full",
            "rounded-(--radius-control) border px-3 py-2 text-center text-xs font-semibold",
            "leading-4 shadow-(--shadow-overlay)",
            activeConciliationTooltip.alert.tone === "error"
              ? "border-(--color-error-main) bg-(--color-error-bg) text-(--color-error-text)"
              : "border-(--color-warning-main) bg-(--color-warning-bg) text-(--color-warning-text)",
          ].join(" ")}
          style={{
            left: activeConciliationTooltip.left,
            top: activeConciliationTooltip.top,
          }}
        >
          {activeConciliationTooltip.alert.tooltip}
        </div>
      ) : null}
    </section>
  );
}

function CurrentStatusOverview({
  route,
  followUpLabel,
  currentIndex,
  currentStage,
  stageCount,
}: {
  route: MaterialTraceabilityRoute;
  followUpLabel?: string;
  currentIndex: number;
  currentStage: MaterialTraceabilityStageDefinition;
  stageCount: number;
}) {
  return (
    <div className={styles.currentOverview}>
      <span
        className={`${currentStatusIconClassName} ${styles.currentIcon}`}
        data-driving={route.stage === "IN_TRANSIT" ? "true" : undefined}
      >
        {currentStage.renderIcon(
          30,
          route.stage !== "DELIVERED",
          route.stage !== "DELIVERED",
        )}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xs text-(--color-text-2)">
            Etapa {currentIndex + 1} de {stageCount}
          </span>
        </div>
        <h2 className={styles.currentTitle}>{currentStage.label}</h2>
        <p className="mt-3 mb-0 max-w-2xl text-sm leading-6 text-(--color-text-2)">
          {route.currentStatus.description}
        </p>
        <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-(--color-text)">
          <span className="size-2 rounded-full bg-(--color-success-main) shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-success-main)_12%,transparent)]" />
          {followUpLabel ?? (route.stage === "DELIVERED"
            ? "Seguimiento finalizado"
            : "Seguimiento activo")}
          {` · Última actualización ${formatJourneyTime(route.currentStatus.latestUpdate)}`}
        </span>
      </div>
    </div>
  );
}

function CurrentStatusFacts({ route, responsibleLabel = "Responsable actual" }: { route: MaterialTraceabilityRoute; responsibleLabel?: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const elapsedDuration = formatElapsedDuration(
    route.currentStatus.latestUpdate,
    now,
  );
  const facts = [
    [responsibleLabel, route.currentStatus.responsible],
    ...(route.stage === "DELIVERED"
      ? []
      : [
          [
            "Tiempo en esta etapa",
            elapsedDuration ??
              route.currentStatus.duration ??
              "Sin movimiento registrado",
          ],
        ]),
    ["Siguiente condición", route.currentStatus.nextCondition],
  ] as const;

  return (
    <dl className="overflow-hidden rounded-(--radius-control) border border-(--color-border-subtle) bg-(--color-surface) text-left">
      {facts.map(([label, value], index) => (
        <div
          key={label}
          className={
            index < facts.length - 1
              ? "border-b border-(--color-border-subtle) px-4 py-3"
              : "px-4 py-3"
          }
        >
          <dt className="text-xs font-semibold text-(--color-text-2)">
            {label}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-(--color-text)">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function MaterialTraceabilityProgressCard({
  route: originalRoute,
  stages: stageDefinitions,
  subjectLabel = "Pedido",
  conciliationAlerts = [],
  followUp,
}: {
  route: MaterialTraceabilityRoute;
  stages?: MaterialTraceabilityStageDefinition[];
  subjectLabel?: string;
  conciliationAlerts?: MaterialTraceabilityConciliationAlert[];
  followUp?: { label: string; nextCondition: string; latestUpdate?: string };
}) {
  const route = followUp ? { ...originalRoute, currentStatus: {
    ...originalRoute.currentStatus,
    nextCondition: followUp.nextCondition,
    latestUpdate: followUp.latestUpdate ?? originalRoute.currentStatus.latestUpdate,
  } } : originalRoute;
  const stages =
    stageDefinitions ??
    (route.visibleStages
      ? defaultTraceStages.filter((stage) =>
          route.visibleStages?.includes(stage.code),
        )
      : defaultTraceStages);
  const currentIndex = stages.findIndex((stage) => stage.code === route.stage);
  const currentStage = stages[currentIndex];
  const cardStyle = {
    "--trace-current-color":
      route.stage === "DELIVERED"
        ? "var(--color-success-main)"
        : "var(--color-primary-500)",
  } as CSSProperties;

  return (
    <article style={cardStyle} className={`${styles.journey} min-w-0`}>
      <Card className="overflow-hidden border border-(--color-border-subtle) bg-(--color-surface) p-0! shadow-none">
        <section
          key={`${route.code}-${route.stage}`}
          className={`${styles.overview} grid gap-6 px-6 py-7 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.7fr)] lg:items-center`}
        >
          <CurrentStatusOverview
            followUpLabel={followUp?.label}
            route={route}
            currentIndex={currentIndex}
            currentStage={currentStage}
            stageCount={stages.length}
          />
          <CurrentStatusFacts route={route} responsibleLabel={followUp ? (subjectLabel === "Programación" ? "Responsable de la programación" : "Responsable del recibido inicial") : undefined} />
        </section>
        <TraceJourney
          route={route}
          stages={stages}
          subjectLabel={subjectLabel}
          conciliationAlerts={conciliationAlerts}
        />
      </Card>
    </article>
  );
}
