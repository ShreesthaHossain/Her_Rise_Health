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

export function periodDateProblem(start: string, end: string | null, today: string) {
  if (!start) return "needStart" as const;
  if (today && (start > today || (end && end > today))) return "notFuture" as const;
  if (end && end < start) return "endAfter" as const;
  return null;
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

export type PhaseId = "unlogged" | "menstrual" | "follicular" | "ovulation" | "luteal" | "due";

export type ChanceId = "lower" | "higher" | "highest" | "unplaced";

export type CycleChance = {
  id: ChanceId;
  window_start: string | null;
  window_end: string | null;
};

export type CyclePhase = {
  id: PhaseId;
  estimated: boolean;
  cycle_start: string | null;
  bleed_end: string | null;
  ovulation_date: string | null;
  next_period_date: string | null;
  chance?: CycleChance | null;
};

export function chanceOn(day: string, phase: CyclePhase | null | undefined): ChanceId | null {
  const chance = phase?.chance;
  if (!chance?.window_start || !chance.window_end) return null;
  if (phase?.next_period_date && day >= phase.next_period_date) return null;
  if (day === chance.window_end) return "highest";
  if (day >= chance.window_start && day < chance.window_end) return "higher";
  return null;
}

export function phaseTone(id: PhaseId | null) {
  if (id === "follicular") return "bg-[#d7eee8]";
  if (id === "ovulation") return "bg-[#f3e4f6] ring-2 ring-plum";
  if (id === "luteal") return "bg-[#f8d5e8]";
  return "";
}

export function phaseOn(day: string, phase: CyclePhase | null | undefined, today = ""): PhaseId | null {
  if (!phase?.cycle_start || !phase.bleed_end || day < phase.cycle_start) return null;
  if (day <= phase.bleed_end) return "menstrual";
  if (!phase.ovulation_date || !phase.next_period_date) {
    if (phase.id === "follicular" && today && day > phase.bleed_end && day <= today) return "follicular";
    return null;
  }
  if (day >= phase.next_period_date) return null;
  if (day < phase.ovulation_date) return "follicular";
  if (day === phase.ovulation_date) return "ovulation";
  return "luteal";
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
