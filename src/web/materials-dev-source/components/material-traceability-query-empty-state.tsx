import { Card } from "@banasandev/banasan-ui";
import type { CSSProperties } from "react";

const routeCardClassName = [
  "grid gap-6 border!",
  "bg-[linear-gradient(105deg,color-mix(in_srgb,var(--color-primary-500)_5%,var(--color-surface))_0%,var(--color-surface)_58%)]",
  "px-6! py-7! shadow-(--shadow-elevated)",
  "md:grid-cols-[minmax(260px,.72fr)_minmax(320px,1fr)] md:items-center",
].join(" ");
const completedRouteStepClassName = [
  "relative z-10 grid size-4 place-items-center rounded-full border-3",
  "border-(--color-surface) bg-(--color-primary-500)",
  "shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-primary-500)_12%,transparent)]",
].join(" ");
const pendingRouteStepClassName = [
  "relative z-10 grid size-4 place-items-center rounded-full border-3",
  "border-(--color-surface) bg-(--color-primary-50)",
  "shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-primary-500)_28%,var(--color-border-subtle))]",
].join(" ");

export function MaterialTraceabilityQueryEmptyState({
  hasQuery,
  idleDescription,
  stepCount,
}: {
  hasQuery: boolean;
  idleDescription: string;
  stepCount: number;
}) {
  const routeCardStyle = {
    borderColor: "color-mix(in srgb, var(--color-primary-500) 42%, var(--color-border-subtle))",
  } satisfies CSSProperties;
  return (
    <Card style={routeCardStyle} className={routeCardClassName}>
      <div className="relative flex items-center justify-between px-3 py-5" aria-hidden="true">
        <span className="absolute left-6 right-6 h-0.5 bg-[color-mix(in_srgb,var(--color-primary-500)_20%,var(--color-border-subtle))]" />
        {Array.from({ length: stepCount }, (_, index) => (
          <span
            key={index}
            className={index === 0 ? completedRouteStepClassName : pendingRouteStepClassName}
          />
        ))}
      </div>
      <div className="grid gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-(--color-primary-600)">Ruta operativa</span>
        <strong className="text-lg text-(--color-text)">
          {hasQuery ? "No hay datos de trazabilidad para mostrar" : "El recorrido aparecerá después de consultar"}
        </strong>
        <p className="m-0 max-w-2xl text-sm leading-6 text-(--color-text-2)">
          {hasQuery
            ? "La información se mostrará cuando la integración de trazabilidad esté disponible."
            : idleDescription}
        </p>
      </div>
    </Card>
  );
}
