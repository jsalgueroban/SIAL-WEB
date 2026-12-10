import { format } from 'date-fns';
import { jwtDecode } from 'jwt-decode';

/** Formats an event instant independently of the browser's local time zone. */
export function formatBogotaDateTime(value: string | Date): string {
  const instant = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(instant.getTime())) return "Sin fecha disponible";
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota", day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(instant);
}

/**
 * Formatea una fecha en formato DD/MM/YYYY HH:MM
 * @param date - La fecha a formatear (puede ser string o Date)
 * @returns Fecha formateada en el formato especificado
 * @example
 * formatDate('2026-04-22T09:20:00')
 * // => '22/04/2026 09:20'
 */
export const formatDate = (date: string | Date, timeZone?: string): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (timeZone) {
      const parts = new Intl.DateTimeFormat('es-CO', {
        timeZone, day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).formatToParts(dateObj);
      const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';
      return `${part('day')}/${part('month')}/${part('year')} ${part('hour')}:${part('minute')}`;
    }
    return format(dateObj, 'dd/MM/yyyy HH:mm');
  } catch {
    return '';
  }
};

export const formatCalendarDate = (date: string): string => {
  try {
    return format(new Date(`${date.slice(0, 10)}T00:00:00`), 'dd/MM/yyyy');
  } catch {
    return '';
  }
};

/**
 * Convierte segundos Unix a un objeto Date.
 * @param seconds - Segundos desde Unix epoch.
 * @returns Date equivalente a los segundos recibidos.
 * @example
 * secondsToDate(1713777600)
 * // => new Date('2024-04-22T09:20:00.000Z')
 */
export const secondsToDate = (seconds: number): Date => {
  return new Date(seconds * 1000);
};

/**
 * Decodifica un token JWT y devuelve su fecha de expiración.
 * @param token - Token JWT en formato string.
 * @returns Date con la fecha de expiración, o Date(0) si el token no tiene `exp` o es inválido.
 * @example
 * getJwtExpiration("eyJhbGciOiJIUzI1NiIs...")
 * // => new Date('2026-06-02T01:00:00.000Z')
 */
export const getJwtExpiration = (token: string): Date => {
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    if (!exp) return new Date(0);
    return secondsToDate(exp);
  } catch {
    return new Date(0);
  }
};

/**
 * Suma (o resta) días a una fecha de calendario ISO, sin depender de la zona horaria.
 * @example
 * addDaysToIsoDate('2026-11-30', 1)
 * // => '2026-12-01'
 */
export const addDaysToIsoDate = (isoDate: string, days: number): string => {
  const match = isoDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days)).toISOString().slice(0, 10);
};

/**
 * Día de la semana de una fecha de calendario ISO con lunes = 0 … domingo = 6.
 * @example
 * isoWeekdayIndex('2026-11-23')
 * // => 0
 */
export const isoWeekdayIndex = (isoDate: string): number | null => {
  const match = isoDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return Number.isNaN(date.getTime()) ? null : (date.getUTCDay() + 6) % 7;
};

/**
 * Formatea una fecha de calendario ISO como DD/MM.
 * @example
 * formatDayMonth('2026-11-23')
 * // => '23/11'
 */
export const formatDayMonth = (isoDate: string): string => {
  const match = isoDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}` : '';
};

/**
 * Fecha de hoy (YYYY-MM-DD) en una zona horaria; por defecto la de la operación (America/Bogota).
 * @example
 * todayIsoInTimeZone()
 * // => '2026-11-26'
 */
export const todayIsoInTimeZone = (timeZone = 'America/Bogota', now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
