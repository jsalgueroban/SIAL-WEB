/** Valida identificadores numéricos positivos que recibe la trazabilidad. */
export function isPositiveInteger(value: string): boolean {
  return /^\d+$/.test(value) && Number(value) > 0;
}
