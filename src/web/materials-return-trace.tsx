import { useEffect } from "react";
import { Card, Notice } from "@banasandev/banasan-ui";
import { getReturnById } from "./materials-return-model.js";
import { MaterialReturnRecord } from "./materials-return-detail";
import { restoreTracePosition, useQueryParams } from "./materials-dev-query.js";

export function MaterialReturnTrace() {
  const { params, setParams } = useQueryParams();
  const returnId = params.get("devolucion")?.trim().toUpperCase() ?? "";
  const context = getReturnById(returnId);
  useEffect(() => { restoreTracePosition(); }, [returnId]);

  function viewOriginal() {
    if (!context) return;
    const changes = { vista: "documento", despacho: context.dispatchId, devolucion: undefined, programacion: undefined };
    const target = new URLSearchParams(location.search);
    Object.entries(changes).forEach(([key, value]) => value === undefined ? target.delete(key) : target.set(key, value));
    const origin = history.state?.traceOrigin ? new URL(history.state.traceOrigin, location.origin) : null;
    const originParams = new URLSearchParams(origin?.search); originParams.sort();
    const sortedTarget = new URLSearchParams(target); sortedTarget.sort();
    if (origin?.pathname === location.pathname && originParams.toString() === sortedTarget.toString()) history.back();
    else setParams(changes, { historyMode: "push" });
  }

  if (!returnId) return <Card className="border border-(--color-border-subtle) bg-(--color-surface) p-5! shadow-none"><h2 className="m-0 text-lg font-semibold">Consultar devolución</h2><p className="mb-0 mt-2 text-sm text-(--color-text-2)">Ingresa el identificador de la devolución para consultar sus materiales, destino y recepción.</p></Card>;
  if (!context) return <Notice variant="error">No se encontró la devolución consultada. Verifica el identificador e intenta nuevamente.</Notice>;
  return <MaterialReturnRecord key={returnId} dispatchId={context.dispatchId} onViewOriginal={viewOriginal} />;
}
