"use client";

import { Button, Card, SelectInput, TextInput } from "@banasandev/banasan-ui";
import { useQueryParams } from "@hooks/useQueryParams";
import { useEffect, useState, type FormEvent } from "react";
import { isPositiveInteger } from "@features/supplies/material-traceability";
import { MaterialTraceabilityOrderTrace } from "./material-traceability-order-trace";
import { MaterialTraceabilitySchedulingTrace } from "./material-traceability-scheduling-trace";
import { MaterialReturnTrace } from "../../materials-return-trace";
import { isReturnId } from "../../materials-return-model.js";

type TraceView = "documento" | "programacion" | "devolucion";

export function MaterialTraceabilityWorkbench() {
  const { params, setParams } = useQueryParams();
  const view: TraceView =
    params.get("vista") === "devolucion" ? "devolucion" : params.get("vista") === "documento" ? "documento" : "programacion";
  const query =
    params.get(view === "devolucion" ? "devolucion" : view === "documento" ? "despacho" : "programacion") ?? "";
  const [identifier, setIdentifier] = useState(query);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => setIdentifier(query), [query, view]);

  function selectView(value: TraceView) {
    setIdentifier("");
    setParams({ vista: value, despacho: undefined, programacion: undefined, devolucion: undefined });
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!(view === "devolucion" ? isReturnId(identifier.trim().toUpperCase()) : isPositiveInteger(identifier))) return;
    if (identifier === query) setAttempt((current) => current + 1);
    setParams({
      vista: view,
      despacho: view === "documento" ? identifier : undefined,
      programacion: view === "programacion" ? identifier : undefined,
      devolucion: view === "devolucion" ? identifier.trim().toUpperCase() : undefined,
    });
  }

  return (
    <div className="grid w-full min-w-0 gap-5">
      <Card className="border border-(--color-border-subtle) bg-(--color-surface) p-4! shadow-none">
        <form
          onSubmit={search}
          className="grid items-end gap-3 sm:grid-cols-[12rem_minmax(0,1fr)_auto]"
        >
          <SelectInput<TraceView>
            id="traceability-search-type"
            label="Buscar por"
            value={view}
            onChange={selectView}
            options={[
              { value: "documento", label: "Documento" },
              { value: "programacion", label: "Programación" },
              { value: "devolucion", label: "Devolución" },
            ]}
          />
          <TextInput
            id="traceability-search-number"
            label={
              view === "devolucion" ? "ID de devolución" : view === "documento" ? "Número de despacho" : "ID de programación"
            }
            placeholder={view === "devolucion" ? "Ej. DEV-10007" : view === "documento" ? "Ej. 10007" : "Ej. 10003"}
            value={identifier}
            maxLength={view === "devolucion" ? 23 : 19}
            onChange={(value) =>
              setIdentifier(view === "devolucion" ? value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 23) : value.replace(/\D/g, "").slice(0, 19))
            }
          />
          <Button type="submit" disabled={!(view === "devolucion" ? isReturnId(identifier.trim().toUpperCase()) : isPositiveInteger(identifier))}>
            Consultar
          </Button>
        </form>
      </Card>
      {view === "devolucion" ? <MaterialReturnTrace key={`return-${attempt}`} /> : view === "programacion" ? (
        <MaterialTraceabilitySchedulingTrace key={`scheduling-${attempt}`} />
      ) : (
        <MaterialTraceabilityOrderTrace key={`document-${attempt}`} />
      )}
    </div>
  );
}
