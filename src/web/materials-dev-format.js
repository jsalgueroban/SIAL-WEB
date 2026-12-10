export function formatDate(value, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("es-CO", { ...(timeZone ? { timeZone } : {}), day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(value));
    const part = (type) => parts.find((item) => item.type === type)?.value ?? "";
    return `${part("day")}/${part("month")}/${part("year")} ${part("hour")}:${part("minute")}`;
  } catch { return ""; }
}
