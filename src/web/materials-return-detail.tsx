import { Button, Card, Table } from "@banasandev/banasan-ui";
import { getReturnContext } from "./materials-return-model.js";
import { formatDate } from "./materials-dev-format.js";
import { MilestonePhotos } from "./materials-dev-source/components/material-traceability-pod-evidence";
import styles from "./materials-dev-source/components/material-traceability-delivery.module.css";

export function MaterialReceiptOutcome({ dispatchId, onViewReturn }: { dispatchId: string; onViewReturn?: (returnId: string) => void }) {
  const context = getReturnContext(dispatchId);
  if (!context) return null;
  const returnId = context.operation?.id;
  return <section className="min-w-0 border-t border-(--color-border-subtle)" aria-labelledby="receipt-outcome-title">
    <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <h3 id="receipt-outcome-title" className="m-0 text-base font-semibold">Resultado del recibido en finca</h3>
      <div className="flex flex-wrap items-center gap-3"><span className="text-xs text-(--color-text-2)">{context.operation ? "Con devolución" : "Sin devolución"}</span>
        {returnId && onViewReturn && <Button id={`view-return-${dispatchId}`} variant="outlined" aria-label={`Ver devolución ${returnId}`} onClick={() => onViewReturn(returnId)}>Ver devolución</Button>}
      </div>
    </header>
    <Table data={context.items} rowKey={(line) => line.code} minWidth="840px" tabIndex={0}
      aria-label="Cantidades aceptadas y devueltas" tableProps={{ "aria-label": "Resultado del recibido por material" }}
      columns={[
        { key: "material", header: "Material solicitado", render: (line) => <span className="grid gap-1"><strong>{line.name}</strong><span className="text-xs text-(--color-text-2)">{line.code} · {line.unit}</span></span> },
        ...([["requested", "Solicitado"], ["delivered", "Entregado"], ["accepted", "Aceptado"], ["returned", "Devuelto"]] as const).map(([key, header]) => ({ key, header, align: "right" as const, render: (line: NonNullable<ReturnType<typeof getReturnContext>>["items"][number]) => line[key] })),
        { key: "cause", header: "Causal", render: (line) => line.returned ? line.cause : "—" },
      ]} />
  </section>;
}

export function MaterialReturnRecord({ dispatchId, onViewOriginal }: { dispatchId: string; onViewOriginal: () => void }) {
  const context = getReturnContext(dispatchId);
  const operation = context?.operation;
  if (!context || !operation) return null;
  const deferred = operation.mode === "deferred";
  const status = operation.received ? "Recibida" : deferred ? "Pendiente de programación" : "Pendiente de recepción";
  const receiver = operation.receipt;
  return <Card className="min-w-0 overflow-hidden border border-(--color-border-subtle) bg-(--color-surface) p-0! shadow-none">
    <header className="border-b border-(--color-border-subtle) px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="m-0 text-lg font-semibold">Devolución {operation.id}</h2><p className="mb-0 mt-1 text-sm text-(--color-text-2)">{status}</p></div><Button id="view-original-dispatch" variant="outlined" onClick={onViewOriginal}>Ver despacho original</Button></div>
      <dl className={styles.documentFacts}>
        {[["Destino", operation.destination], ["Documento original", operation.originalDispatchId], ["Modalidad", deferred ? "Diferida" : "Retorno inmediato"], ["Programación original", operation.schedulingId]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </header>
    <section className="min-w-0 border-b border-(--color-border-subtle)" aria-labelledby="return-materials-title">
      <h3 id="return-materials-title" className="m-0 px-5 py-4 text-base font-semibold">Materiales de la devolución</h3>
      <Table data={context.items.filter((line) => line.returned > 0)} rowKey={(line) => line.code} minWidth="560px" tabIndex={0}
        aria-label="Materiales devueltos" tableProps={{ "aria-label": "Cantidades de la devolución" }}
        columns={[
          { key: "material", header: "Material solicitado", render: (line) => <span className="grid gap-1"><strong>{line.name}</strong><span className="text-xs text-(--color-text-2)">{line.code} · {line.unit}</span></span> },
          { key: "returned", header: "Devuelto", align: "right", render: (line) => line.returned },
          { key: "cause", header: "Causal", render: (line) => <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{line.cause}</span> },
        ]} />
    </section>
    <ol className={styles.columns} aria-label="Registro y recepción de la devolución">
      <li className={styles.milestone}>
        <div className={styles.milestoneHeading}><h3>Devolución registrada</h3><span className="text-xs text-(--color-text-2)">Registrada</span></div>
        <dl className={styles.facts}>
          {[["Registro", formatDate(operation.registeredAt, "America/Bogota")], ["Responsable", operation.registeredBy.name], ["Origen", operation.origin], ["Materiales devueltos", String(context.items.filter((line) => line.returned > 0).length)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </li>
      <li className={styles.milestone}>
        <div className={styles.milestoneHeading}><h3>Recibido de devolución</h3><span className="text-xs text-(--color-text-2)">{receiver ? "POD válido" : deferred ? "Pendiente de programación" : "Pendiente"}</span></div>
        {receiver ? <>
          <dl className={styles.facts}>
            {[["Registro", formatDate(receiver.registeredAt, "America/Bogota")], ["Responsable", receiver.registeredBy.name], ["Identificación", receiver.registeredBy.documentNumber], ["Validación OTP", "Validado"]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <MilestonePhotos key={operation.id} milestone={receiver} orderDispatchId={dispatchId} labelOverride="Recibido de devolución" />
        </> : <p className="mb-0 mt-4 text-sm leading-6 text-(--color-text-2)">{deferred ? "La devolución está pendiente de programación. Aún no hay un recibido de devolución registrado." : "Falta confirmar la recepción de los materiales devueltos en el destino registrado."}</p>}
      </li>
    </ol>
  </Card>;
}
