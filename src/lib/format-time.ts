const DEFAULT_LOCALE_TIMEZONES: Record<string, string> = {
  "zh-CN": "Asia/Shanghai",
  "zh-TW": "Asia/Shanghai",
  ja: "Asia/Tokyo",
  en: "UTC",
};
const MAX_FORMATTERS = 32;
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = formatterCache.get(timeZone);
  if (cached) return cached;
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  if (formatterCache.size >= MAX_FORMATTERS) {
    const oldest = formatterCache.keys().next().value;
    if (oldest !== undefined) formatterCache.delete(oldest);
  }
  formatterCache.set(timeZone, fmt);
  return fmt;
}

export function resolveSiteTimeZone(site: { locale: string }): string {
  const raw = (site as { timezone?: string }).timezone;
  const tz = typeof raw === "string" ? raw.trim() : "";
  if (tz && tz.length <= 64) {
    try {
      getFormatter(tz);
      return tz;
    } catch {
      /* fallback */
    }
  }
  return DEFAULT_LOCALE_TIMEZONES[site.locale] ?? "UTC";
}

function getParts(iso: string, timeZone: string): Record<string, string> | null {
  const s = iso.trim();
  const norm = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)
    ? `${s.replace(" ", "T")}Z`
    : s;
  const date = new Date(norm);
  if (Number.isNaN(date.getTime())) return null;
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = getFormatter(timeZone);
  } catch {
    fmt = getFormatter("UTC");
  }
  const map: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) map[part.type] = part.value;
  if (map.hour === "24") map.hour = "00";
  return map;
}

export function formatDateTimeInTz(iso: string, timeZone: string): string {
  const p = getParts(iso, timeZone);
  return p ? `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}` : iso.slice(0, 16).replace("T", " ");
}

export function formatDateInTz(iso: string, timeZone: string): string {
  const p = getParts(iso, timeZone);
  return p ? `${p.year}-${p.month}-${p.day}` : iso.slice(0, 10);
}

export interface DateParts {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
}

export function getDatePartsInTz(iso: string, timeZone: string): DateParts | null {
  const p = getParts(iso, timeZone);
  return p ? { year: p.year ?? "", month: p.month ?? "", day: p.day ?? "", hour: p.hour ?? "", minute: p.minute ?? "" } : null;
}

export function formatMonthDayInTz(iso: string, timeZone: string): string {
  const p = getParts(iso, timeZone);
  return p ? `${p.month}-${p.day}` : iso.slice(5, 10);
}

/** Relative time like "6天前"; falls back to YYYY-MM-DD for older dates. */
export function formatRelativeTime(iso: string, timeZone: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  const diff = Date.now() - date.getTime();
  if (diff < 0) return formatDateInTz(iso, timeZone);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}天前`;
  return formatDateInTz(iso, timeZone);
}

const MONTH_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export function monthShortEn(month: string): string {
  const n = Number.parseInt(month, 10);
  return MONTH_EN[n - 1] ?? month;
}
