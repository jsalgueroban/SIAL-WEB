import { Card, DocumentListIcon } from "@banasandev/banasan-ui";
import type {
  MaterialTraceabilityOrder,
  MaterialTraceabilitySuborderStatus,
} from "@features/supplies/material-traceability";

function statusClass(status: MaterialTraceabilitySuborderStatus): string {
  if (status === "ENTREGADO")
    return "bg-(--color-success-bg) text-(--color-success-text)";
  if (status === "EN TRÁNSITO")
    return "bg-(--color-primary-50) text-(--color-primary-600)";
  if (status === "PROGRAMADO")
    return "bg-(--color-warning-bg) text-(--color-warning-text)";

  return "bg-(--color-soft-surface) text-(--color-text-2)";
}

function DocumentSuborders({
  suborders,
}: {
  suborders: MaterialTraceabilityOrder["documents"][number]["suborders"];
}) {
  if (suborders.length <= 1) return null;

  return (
    <div className="mt-2 border-t border-(--color-border-subtle) pt-2">
      <span className="text-xs font-semibold text-(--color-text-2)">
        Particiones
      </span>
      <ul className="mt-1 grid gap-1">
        {suborders.map((suborder) => (
          <li
            key={suborder.code}
            className="flex min-w-0 items-center justify-between gap-2 text-xs"
          >
            <span className="min-w-0 break-all font-semibold text-(--color-text)">
              {suborder.code}
            </span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 font-semibold ${statusClass(suborder.status)}`}
            >
              {suborder.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DocumentCard({
  document,
}: {
  document: MaterialTraceabilityOrder["documents"][number];
}) {
  return (
    <article className="min-w-0 rounded-(--radius-control) border border-(--color-border-subtle) bg-(--color-soft-surface) px-3 py-2.5 text-left">
      <div className="flex items-start justify-between gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-(--color-primary-50) text-(--color-primary-600)">
          <DocumentListIcon size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-(--color-text-2)">
            {document.type}
          </span>
          <strong className="mt-0.5 block break-all text-sm text-(--color-text)">
            {document.code}
          </strong>
        </div>
        {document.suborders.length === 1 && (
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${statusClass(document.suborders[0].status)}`}
          >
            {document.suborders[0].status}
          </span>
        )}
      </div>
      <DocumentSuborders suborders={document.suborders} />
    </article>
  );
}

export function MaterialTraceabilityOrderDocuments({
  order,
}: {
  order: MaterialTraceabilityOrder;
}) {
  return (
    <Card className="border border-(--color-border-subtle) bg-(--color-surface) p-5! shadow-none">
      <div className="text-left">
        <span className="text-xs font-bold uppercase tracking-[0.1em] text-(--color-primary-600)">
          Documentos del pedido
        </span>
      </div>
      <div className="mt-3 grid gap-2 lg:grid-cols-3">
        {order.documents.map((document) => (
          <DocumentCard key={document.code} document={document} />
        ))}
      </div>
    </Card>
  );
}
