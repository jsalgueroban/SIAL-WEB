// Escenarios ilustrativos de consulta. No son registros ni contratos de backend.
export const returnCases = {
  "PED-2026-2926-01": { label: "Retorno inmediato pendiente", mode: "immediate", received: false },
  "PED-2026-2926-02": { label: "Retorno recibido", mode: "immediate", received: true },
  "PED-2026-2926-03": { label: "Devolución diferida", mode: "deferred", received: false },
  "PED-2026-2926-04": { label: "Sin devolución", mode: "none", received: false },
};

export function makeReturnOrders(base) {
  return Object.fromEntries(Object.entries(returnCases).map(([id, scenario]) => [id, {
    ...base, source: "Aviso de corte · Semana 39", requested: "520 unidades", current: 6,
    returnScenario: scenario,
    stages: base.stages.map((stage, index) => index === 6
      ? [stage[0], stage[1], stage[2], scenario.mode === "none"
        ? "Recepción confirmada en finca, sin cantidades devueltas."
        : "Recepción conciliada en finca. Las cantidades aceptadas y devueltas están registradas por material.", "Foto + firma · POD inicial"]
      : index === 1 ? [stage[0], stage[1], stage[2], stage[3], `Solicitud ${id}`] : [...stage]),
  }]));
}

export function receiptLines(mode) {
  return [
    { code: "101279", name: "Caja cartón corrugado", unit: "UN", requested: 400, delivered: 400, accepted: mode === "none" ? 400 : 380, returned: mode === "none" ? 0 : 20, cause: "Mal estado" },
    { code: "4925", name: "Zuncho amarillo", unit: "UN", requested: 100, delivered: mode === "none" ? 100 : 110, accepted: 100, returned: mode === "none" ? 0 : 10, cause: "Actualización de aviso de corte" },
    { code: "8831", name: "Esquinero de protección", unit: "UN", requested: 10, delivered: 10, accepted: mode === "none" ? 10 : 0, returned: mode === "none" ? 0 : 10, cause: "Envío equivocado" },
    { code: "8832", name: "Protector de pallet", unit: "UN", requested: 10, delivered: 10, accepted: mode === "none" ? 10 : 0, returned: mode === "none" ? 0 : 10, cause: "Otro · Empaque abierto y expuesto a humedad" },
  ];
}

export function returnTrackingSummary(scenario) {
  if (!scenario || scenario.mode === "none") return null;
  if (scenario.received) return { tracking: "Entrega y retorno confirmados", timing: "Retorno recibido", next: "Devolución recibida", updated: "22 sep · 16:40" };
  if (scenario.mode === "deferred") return { tracking: "Entrega conciliada · devolución pendiente", timing: "Recepción inicial cerrada", next: "Programación posterior pendiente" };
  return { tracking: "Entrega conciliada · seguimiento del retorno activo", timing: "Retorno abierto", next: "Confirmar recibido de devolución" };
}
