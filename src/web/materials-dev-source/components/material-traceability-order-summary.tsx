import type { MaterialTraceabilityOrder } from "@features/supplies/material-traceability";

const quantityFormatter = new Intl.NumberFormat("es-CO");

interface OrderFact {
  label: string;
  value: string;
  detail?: string;
}

export function MaterialTraceabilityOrderSummary({
  order,
}: {
  order: MaterialTraceabilityOrder;
}) {
  const materialNames = order.materials.map((material) => material.name).join(" · ");
  const isMultipleMaterialOrder = order.materials.length > 1;
  const facts: OrderFact[] = [
    {
      label: isMultipleMaterialOrder ? "Materiales solicitados" : "Material solicitado",
      value: materialNames,
      detail: order.materials
        .map(
          (material) =>
            `${quantityFormatter.format(material.requestedQuantity)} unidades de ${material.name}`,
        )
        .join(" · "),
    },
    { label: "Destino", value: order.destination },
    { label: "Documentos logísticos", value: `${order.documents.length} documento${order.documents.length === 1 ? "" : "s"}` },
    { label: "Origen", value: order.origin },
  ];

  return (
    <section className="mt-5 border-t border-(--color-border-subtle) pt-5">
      <dl className="grid sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ label, value, detail }, index) => (
          <div key={label} className="relative min-w-0 px-4 py-2 text-center">
            {index > 0 && <span aria-hidden="true" className="absolute top-2 bottom-2 left-0 w-px bg-(--color-border-subtle)" />}
            <dt className="text-xs font-bold text-(--color-text-2)">{label}</dt>
            <dd className="mt-1 break-words text-sm font-semibold text-(--color-text)">{value}</dd>
            {detail && <span className="mt-1 block break-words text-xs leading-4 text-(--color-text-2)">{detail}</span>}
          </div>
        ))}
      </dl>
    </section>
  );
}
