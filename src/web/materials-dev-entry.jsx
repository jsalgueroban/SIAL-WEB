import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import "banasan-ui-errors/style.css";
import "./materials-dev-utilities.css";
import { MaterialTraceabilityWorkbench } from "./materials-dev-source/components/material-traceability-workbench.tsx";
import { useQueryParams } from "./materials-dev-query.js";

const legacyIds = { "PED-2026-2926-01": "10007", "PED-2026-2926-02": "10008", "PED-2026-2926-03": "10009", "PED-2026-2926-04": "10010", "PED-2026-10481": "10007", "PED-2026-10482": "10007" };
const initial = new URLSearchParams(location.search);
if (!initial.has("vista") && legacyIds[initial.get("pedido")]) {
  initial.set("vista", "documento"); initial.set("despacho", legacyIds[initial.get("pedido")]);
  initial.delete("pedido"); initial.delete("propuesta"); initial.delete("composicion");
  history.replaceState({}, "", `${location.pathname}?${initial}`);
}

function MaterialsDevTraceability() {
  const { params } = useQueryParams();
  const isReturn = params.get("vista") === "devolucion";
  const title = isReturn ? "Trazabilidad de devolución" : "Trazabilidad de transporte";
  useEffect(() => { document.title = `SIAL | ${title}`; }, [title]);
  return <>
    <p className="page-eyebrow">{isReturn ? "Transporte / Trazabilidad / Devolución" : "Transporte / Trazabilidad de materiales"}</p>
    <div className="page-header"><div><h1 id="trace-page-title" tabIndex={-1} className="page-title">{title}</h1><p className="page-subtitle">{isReturn ? "Consulta los materiales devueltos, su destino y la recepción del retorno." : "Consulta el recorrido de una programación o de un documento, junto con sus validaciones de entrega."}</p></div></div>
    <MaterialTraceabilityWorkbench />
  </>;
}

const target = document.querySelector("[data-sial-returns-view]");
if (target) createRoot(target).render(<MaterialsDevTraceability />);
