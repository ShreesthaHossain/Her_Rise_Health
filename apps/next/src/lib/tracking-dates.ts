export function dhakaToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function eachDate(start: string, end: string) {
  const days: string[] = [];
  let cursor = start;
  while (cursor <= end && days.length < 400) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function periodDays(start: string, end: string | null, today: string) {
  const close = end ?? (today && today >= start ? today : start);
  return eachDate(start, close);
}

const openPeriodKey = "herrise-open-period";

export function rememberOpenPeriod(period: { start: string; end: string | null } | null) {
  if (typeof localStorage === "undefined") return;
  if (!period) localStorage.removeItem(openPeriodKey);
  else localStorage.setItem(openPeriodKey, JSON.stringify(period));
}

export function readOpenPeriod() {
  if (typeof localStorage === "undefined") return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(openPeriodKey) ?? "") as { start?: string; end?: string | null };
    if (!parsed.start) return null;
    return { start: parsed.start, end: parsed.end ?? null };
  } catch {
    return null;
  }
}

export function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    return { key, label: day.getDate(), inMonth: day.getMonth() === month };
  });
}
