"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useLocale } from "@/components/providers";
import { accountFetch } from "@/lib/api/account";
import { addDays, chanceOn, dhakaToday, eachDate, monthCells, periodDateProblem, periodDays, phaseOn, phaseTone, readOpenPeriod, rememberOpenPeriod, trackingDownload, type ChanceId, type CycleItem, type CyclePhase, type CycleSummary, type PhaseId, type ReminderItem } from "@/lib/tracking";
import { EmptyNote, LoadingNote, MetricStrip, Panel, SaveError, fieldClass, useTrackingCopy } from "./ui";

type Page = { items: CycleItem[]; total: number };

const phaseOrder = ["menstrual", "follicular", "ovulation", "luteal"] as const;

function phaseLabel(id: PhaseId, t: ReturnType<typeof useTrackingCopy>) {
  if (id === "menstrual") return t.phaseMenstrual;
  if (id === "follicular") return t.phaseFollicular;
  if (id === "ovulation") return t.phaseOvulation;
  if (id === "luteal") return t.phaseLuteal;
  if (id === "due") return t.phaseDue;
  return t.phaseUnlogged;
}

const chanceOrder = ["lower", "higher", "highest"] as const;

function chanceLabel(id: ChanceId, t: ReturnType<typeof useTrackingCopy>) {
  if (id === "lower") return t.chanceLower;
  if (id === "higher") return t.chanceHigher;
  if (id === "highest") return t.chanceHighest;
  return t.chanceUnplaced;
}

function chanceNote(phase: CyclePhase | null | undefined, t: ReturnType<typeof useTrackingCopy>) {
  const chance = phase?.chance?.id ?? "unplaced";
  if (!phase || phase.id === "unlogged") return t.chanceUnloggedNote;
  if (chance === "highest") return t.chanceHighestNote;
  if (chance === "higher") return t.chanceHigherNote;
  if (chance === "lower" && phase.id === "menstrual" && !phase.ovulation_date) return t.chanceMenstrualNote;
  if (chance === "lower") return t.chanceLowerNote;
  if (phase.id === "due") return t.chanceDueNote;
  return t.chanceEarlyNote;
}

function phaseNote(phase: CyclePhase | null | undefined, t: ReturnType<typeof useTrackingCopy>) {
  if (!phase || phase.id === "unlogged") return t.phaseUnloggedNote;
  if (phase.id === "menstrual") return t.phaseMenstrualNote;
  if (phase.id === "due") return t.phaseDueNote;
  if (phase.id === "ovulation") return t.phaseOvulationNote;
  if (phase.id === "luteal") return t.phaseLutealNote;
  return phase.ovulation_date ? t.phaseFollicularNote : t.phaseEarlyNote;
}

const phaseToneClass: Record<(typeof phaseOrder)[number], string> = {
  menstrual: "bg-rose text-plum",
  follicular: "bg-[#d7eee8] text-ink",
  ovulation: "bg-[#f3e4f6] text-plum",
  luteal: "bg-[#f8d5e8] text-plum",
};

function countInclusive(start: string, end: string) {
  if (!start || !end || end < start) return 0;
  return eachDate(start, end).length;
}

/** Day lengths for the four teaching phases from logged/estimated dates. */
function phaseDayCounts(phase: CyclePhase | null | undefined): Record<(typeof phaseOrder)[number], number | null> {
  const blank = { menstrual: null, follicular: null, ovulation: null, luteal: null } as const;
  if (!phase?.cycle_start || !phase.bleed_end || phase.bleed_end < phase.cycle_start) {
    return { ...blank };
  }
  const menstrual = countInclusive(phase.cycle_start, phase.bleed_end);
  const dated =
    Boolean(phase.ovulation_date) &&
    Boolean(phase.next_period_date) &&
    phase.ovulation_date! > phase.bleed_end &&
    phase.next_period_date! > phase.ovulation_date!;
  if (!dated || !phase.ovulation_date || !phase.next_period_date) {
    return { menstrual, follicular: null, ovulation: null, luteal: null };
  }
  return {
    menstrual,
    follicular: countInclusive(addDays(phase.bleed_end, 1), addDays(phase.ovulation_date, -1)),
    ovulation: 1,
    luteal: countInclusive(addDays(phase.ovulation_date, 1), addDays(phase.next_period_date, -1)),
  };
}

function formatPhaseDays(days: number | null, t: ReturnType<typeof useTrackingCopy>) {
  if (days == null) return t.phaseDaysUnknown;
  if (days <= 1) return t.phaseDaysOne;
  return `${t.phaseDaysLabel} ${days} ${t.phaseDaysUnit}`;
}

/** Compact strip: all four phases + which one is now. */
export function CyclePhaseNow({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const phase = summary?.phase;
  const id = phase?.id ?? "unlogged";
  const nowLabel = phaseLabel(id, t);
  const inFour = phaseOrder.includes(id as (typeof phaseOrder)[number]);
  const daysByPhase = phaseDayCounts(phase ?? null);
  const about = {
    menstrual: t.phaseMenstrualAbout,
    follicular: t.phaseFollicularAbout,
    ovulation: t.phaseOvulationAbout,
    luteal: t.phaseLutealAbout,
  };
  const chanceBand = {
    menstrual: t.phaseChanceMenstrualBand,
    follicular: t.phaseChanceFollicularBand,
    ovulation: t.phaseChanceOvulationBand,
    luteal: t.phaseChanceLutealBand,
  };
  const chanceTip = {
    menstrual: t.phaseChanceMenstrualTip,
    follicular: t.phaseChanceFollicularTip,
    ovulation: t.phaseChanceOvulationTip,
    luteal: t.phaseChanceLutealTip,
  };
  return (
    <div aria-label={t.phaseToday}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs tracking-[0.08em] text-muted uppercase">{t.phaseToday}</p>
          <p className="mt-1 text-xl font-medium tracking-tight text-plum">
            {locale === "bn" ? `এখন · ${nowLabel}` : `Now · ${nowLabel}`}
          </p>
        </div>
        {summary?.current_cycle_day != null && (
          <p className="text-sm text-muted">
            {t.cycleDay} {summary.current_cycle_day}
          </p>
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {phaseOrder.map((item) => {
          const active = id === item;
          const daysText = formatPhaseDays(daysByPhase[item], t);
          const tip = `${phaseLabel(item, t)}. ${about[item]} ${daysText}. ${t.phaseChanceLabel}: ${chanceBand[item]}. ${chanceTip[item]}`;
          return (
            <button
              key={item}
              type="button"
              className={`phase-tip group relative rounded-2xl px-2.5 py-2.5 text-center transition outline-none focus-visible:ring-2 focus-visible:ring-plum ${active ? `${phaseToneClass[item]} ring-2 ring-plum shadow-sm` : "bg-secondary/70 text-muted hover:bg-secondary"}`}
              aria-current={active ? "true" : undefined}
              aria-describedby={`phase-tip-${item}`}
            >
              <p className={`text-[0.7rem] font-medium ${active ? "" : "opacity-80"}`}>{phaseLabel(item, t)}</p>
              <p className={`mt-1 text-[0.65rem] tabular-nums ${active ? "font-semibold text-ink" : "opacity-70"}`}>
                {daysByPhase[item] == null ? "—" : daysByPhase[item] === 1 ? t.phaseDaysOne : `${daysByPhase[item]} ${t.phaseDaysUnit}`}
              </p>
              <p className={`mt-0.5 text-[0.62rem] leading-snug ${active ? "font-semibold text-plum/90" : "opacity-70"}`}>
                {t.phaseChanceLabel}: {chanceBand[item]}
              </p>
              {active && (
                <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.06em]">
                  {locale === "bn" ? "চলছে" : "Now"}
                </p>
              )}
              <span
                id={`phase-tip-${item}`}
                role="tooltip"
                className="phase-tip-panel pointer-events-none absolute left-1/2 z-30 w-[min(17rem,72vw)] -translate-x-1/2 rounded-2xl border border-line bg-surface px-3 py-2.5 text-left text-xs leading-relaxed text-ink opacity-0 shadow-lg transition duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <span className="block font-medium text-plum">{phaseLabel(item, t)}</span>
                <span className="mt-1 block text-muted">{about[item]}</span>
                <span className="mt-2 block rounded-xl bg-secondary/80 px-2 py-1.5 font-medium text-ink">
                  {daysText}
                </span>
                <span className="mt-1.5 block rounded-xl bg-secondary/80 px-2 py-1.5 font-medium text-ink">
                  {t.phaseChanceLabel}: {chanceBand[item]}
                </span>
                <span className="mt-1.5 block text-muted">{chanceTip[item]}</span>
              </span>
              <span className="sr-only">{tip}</span>
            </button>
          );
        })}
      </div>
      {!inFour && (
        <p className="mt-2 text-xs text-muted">
          {id === "due"
            ? (locale === "bn" ? "আনুমানিক পরের মাসিকের কাছাকাছি।" : "Around the estimated next period.")
            : (locale === "bn" ? "পর্ব দেখতে মাসিক লগ করুন।" : "Log a period to place today’s phase.")}
        </p>
      )}
      {inFour && <p className="mt-2 text-sm leading-relaxed text-muted">{phaseNote(phase, t)}</p>}
    </div>
  );
}

export function CyclePhaseCard({ summary, detailed = false }: { summary: CycleSummary | null; detailed?: boolean }) {
  const t = useTrackingCopy();
  if (!summary) return null;
  const phase = summary.phase;
  const chanceId = phase?.chance?.id ?? "unplaced";
  const about = {
    menstrual: t.phaseMenstrualAbout,
    follicular: t.phaseFollicularAbout,
    ovulation: t.phaseOvulationAbout,
    luteal: t.phaseLutealAbout,
  };
  return (
    <div className="hr-surface rounded-[1.7rem] p-5 text-ink sm:p-6">
      <CyclePhaseNow summary={summary} />
      <div className="mt-3 rounded-2xl bg-white/80 px-3 py-2">
        <p className="text-xs text-muted">{t.chanceToday}</p>
        <p className="mt-1 text-base">{chanceLabel(chanceId, t)}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{chanceNote(phase, t)}</p>
        <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[11px]">
          {chanceOrder.map((item) => (
            <span key={item} className={`rounded-full px-1 py-1 ${chanceId === item ? "bg-plum text-white" : "bg-white text-muted"}`}>{chanceLabel(item, t)}</span>
          ))}
        </div>
      </div>
      {detailed && (
        <div className="mt-4 grid gap-2">
          <p className="text-xs font-medium">{t.phaseLearn}</p>
          {phaseOrder.map((item) => (
            <p key={item} className="text-xs leading-relaxed text-muted"><span className="text-ink">{phaseLabel(item, t)}. </span>{about[item]}</p>
          ))}
          <p className="text-xs leading-relaxed text-muted">{t.phaseEstimate}</p>
          <p className="text-xs leading-relaxed text-muted">{t.chanceAbout}</p>
        </div>
      )}
    </div>
  );
}

export function DoctorHint({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  const hints = summary?.doctor_hints ?? [];
  if (!hints.length) return null;
  return (
    <div className="hr-surface rounded-[1.1rem] px-4 py-3 text-sm" role="note">
      <p className="font-medium text-ink">{t.hintTitle}</p>
      <ul className="mt-1 list-disc pl-5 text-muted">{hints.map((id) => <li key={id}>{t.hints[id]}</li>)}</ul>
      <p className="mt-2 text-muted">{t.hintBody}</p>
      <Link href="/doctors" className="mt-2 inline-block font-medium text-plum underline">{t.findDoctor}</Link>
    </div>
  );
}

export function CyclePredictionNotice({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  if (!summary) return null;
  if (!summary.prediction) {
    return (
      <details className="hr-surface rounded-[1.1rem] px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium text-ink">
          {locale === "bn" ? "অনুমান এখনো তৈরি হয়নি" : "Estimate not ready yet"}
        </summary>
        <p className="mt-2 text-muted">{summary.prediction_note ?? t.notEnough}</p>
      </details>
    );
  }
  return (
    <details className="hr-surface rounded-[1.1rem] px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-ink">
        {locale === "bn" ? "আনুমানিক জানালা" : "Estimated window"} · {summary.prediction.earliest} – {summary.prediction.latest}
      </summary>
      <p className="mt-2 text-muted">
        {summary.prediction.label} ±{summary.prediction.uncertainty_days} {t.days}.
        {summary.disclaimer ? ` ${summary.disclaimer}` : ""}
      </p>
      <p className="mt-2 text-xs text-muted">{locale === "bn" ? "অনুমান কীভাবে কাজ করে: সংরক্ষিত শুরুর তারিখের ব্যবধান থেকে তৈরি। এটি পরিমাপ নয়।" : "How estimates work: calculated from gaps between saved start dates. Not a measured result."}</p>
    </details>
  );
}

export function CycleStatsCard({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  const rows = [
    [t.cycleDay, summary?.current_cycle_day ?? "—"],
    [t.averageCycle, summary?.average_cycle_length ?? "—"],
    [t.averagePeriod, summary?.average_period_duration ?? "—"],
    [t.variation, summary?.cycle_length_variation ?? "—"],
    [t.records, summary?.record_count ?? 0],
  ];
  return (
    <div className="grid gap-3">
      <MetricStrip items={rows.map(([label, value]) => ({ label: String(label), value }))} />
      <p className="text-xs text-muted">{t.statsNote}</p>
    </div>
  );
}

export function FlowSelector({ value, onChange }: { value: string; onChange: (value: "light" | "medium" | "heavy") => void }) {
  const t = useTrackingCopy();
  const options = [["light", t.light], ["medium", t.medium], ["heavy", t.heavy]] as const;
  return (
    <div className="flex gap-2" role="radiogroup" aria-label={t.flow}>
      {options.map(([key, label]) => (
        <button key={key} type="button" role="radio" aria-checked={value === key} className={`h-10 rounded-full px-4 text-sm ${value === key ? "bg-plum text-white" : "bg-ivory"}`} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function PainLevelSlider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const t = useTrackingCopy();
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{t.pain}: {value}</span>
      <input type="range" min={0} max={10} value={value} aria-valuemin={0} aria-valuemax={10} aria-valuenow={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export function PeriodEntryDialog({
  editing,
  start,
  end,
  flow,
  pain,
  notes,
  onStart,
  onEnd,
  onFlow,
  onPain,
  onNotes,
  onSave,
  onCancel,
}: {
  editing: boolean;
  start: string;
  end: string;
  flow: "light" | "medium" | "heavy";
  pain: number;
  notes: string;
  onStart: (value: string) => void;
  onEnd: (value: string) => void;
  onFlow: (value: "light" | "medium" | "heavy") => void;
  onPain: (value: number) => void;
  onNotes: (value: string) => void;
  onSave: () => Promise<void>;
  onCancel?: () => void;
}) {
  const t = useTrackingCopy();
  const [error, setError] = useState("");

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        void onSave().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Error"));
      }}
    >
      <label className="grid gap-1 text-sm"><span className="text-muted">{t.start}</span><input className={fieldClass} type="date" required value={start} onChange={(event) => onStart(event.target.value)} /></label>
      <label className="grid gap-1 text-sm">
        <span className="text-muted">{t.markEnd}</span>
        <input className={fieldClass} type="date" min={start || undefined} value={end} onChange={(event) => onEnd(event.target.value)} />
        <span className="text-xs text-muted">{t.endOptional}</span>
      </label>
      <details className="rounded-2xl bg-ivory/80 px-3 py-2">
        <summary className="cursor-pointer py-2 text-sm text-muted">{t.optionalDetails}</summary>
        <div className="grid gap-3 pt-2">
          <FlowSelector value={flow} onChange={onFlow} />
          <PainLevelSlider value={pain} onChange={onPain} />
          <label className="grid gap-1 text-sm"><span className="text-muted">{t.notes}</span><textarea className="min-h-20 rounded-2xl border border-line bg-ivory px-3 py-2 text-sm" value={notes} onChange={(event) => onNotes(event.target.value)} /></label>
        </div>
      </details>
      <SaveError message={error} />
      <div className="flex gap-2">
        <button className="h-11 rounded-full bg-plum px-5 text-sm text-white disabled:opacity-50" type="submit" disabled={!start}>{editing ? t.edit : t.save}</button>
        {onCancel && <button className="h-11 rounded-full px-4 text-sm" type="button" onClick={onCancel}>{t.cancel}</button>}
      </div>
    </form>
  );
}

export function CycleCalendar({
  items,
  summary,
  draftStart,
  draftEnd,
  marking,
  onMarking,
  onDay,
  onPreview,
  onDraftDates,
  onSave,
  onStopToday,
  onClear,
  saving,
  compact = false,
}: {
  items: CycleItem[];
  summary: CycleSummary | null;
  draftStart: string;
  draftEnd: string;
  marking: "start" | "end";
  onMarking: (mode: "start" | "end") => void;
  onDay: (day: string) => void;
  onPreview?: (start: string, end: string) => void;
  onDraftDates?: (start: string, end: string) => void;
  onSave: () => void;
  onStopToday?: () => void;
  onClear: () => void;
  saving: boolean;
  compact?: boolean;
}) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const [today, setToday] = useState("");
  const [cursor, setCursor] = useState("");
  const [slide, setSlide] = useState<"next" | "prev" | "">("");
  const anchor = useRef("");
  const [mode, setMode] = useState<"period" | "note">("period");
  const [dayNotes, setDayNotes] = useState<ReminderItem[]>([]);
  const [noteDay, setNoteDay] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteError, setNoteError] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  useEffect(() => {
    const now = dhakaToday();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read after mount so the first paint matches the server HTML
    setToday(now);
    setCursor((current) => current || now.slice(0, 7));
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
    if (draftStart) setCursor(draftStart.slice(0, 7));
  }, [draftStart]);
  const cells = cursor ? monthCells(Number(cursor.slice(0, 4)), Number(cursor.slice(5, 7)) - 1) : [];
  const recorded = useMemo(() => {
    const days = new Set<string>();
    // Open periods (no end) stretch through today until the user returns to close them.
    items.forEach((item) => periodDays(item.period_start, item.period_end, today).forEach((day) => days.add(day)));
    return days;
  }, [items, today]);
  const estimated = useMemo(() => {
    const days = new Set<string>();
    if (!summary?.prediction) return days;
    eachDate(summary.prediction.earliest, summary.prediction.latest).forEach((day) => {
      if (!recorded.has(day)) days.add(day);
    });
    return days;
  }, [recorded, summary]);
  const liveDays = useMemo(() => {
    const days = new Set<string>();
    if (draftStart) periodDays(draftStart, draftEnd || null, today).forEach((day) => days.add(day));
    return days;
  }, [draftEnd, draftStart, today]);
  const count = liveDays.size;
  const openSaved = items.some((item) => !item.period_end);
  const noted = useMemo(() => new Set(dayNotes.map((item) => item.schedule_config.date).filter((day): day is string => Boolean(day))), [dayNotes]);

  async function loadNotes() {
    try {
      const page = await accountFetch<{ items: ReminderItem[] }>("/reminders");
      setDayNotes(page.items.filter((item) => item.enabled && item.schedule_config.frequency === "once"));
    } catch {
      setDayNotes([]);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts a load when its inputs change
    void loadNotes();
  }, []);

  async function saveNote() {
    const text = noteText.trim();
    if (!noteDay || text.length < 2) return;
    setNoteSaving(true);
    setNoteError("");
    try {
      await accountFetch("/reminders", {
        method: "POST",
        body: JSON.stringify({
          title: text.slice(0, 80),
          reminder_type: "custom",
          schedule_config: { frequency: "once", date: noteDay, time: "09:00", timezone: "Asia/Dhaka" },
        }),
      });
      setNoteText("");
      await loadNotes();
      window.dispatchEvent(new Event("herrise-notes"));
    } catch (reason) {
      setNoteError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setNoteSaving(false);
    }
  }

  async function removeNote(id: string) {
    await accountFetch(`/reminders/${id}`, { method: "DELETE" });
    await loadNotes();
    window.dispatchEvent(new Event("herrise-notes"));
  }
  const continuing = Boolean(draftStart) && !draftEnd;

  function go(delta: number) {
    if (!cursor) return;
    setSlide(delta > 0 ? "next" : "prev");
    setCursor(shiftMonth(cursor, delta));
  }

  const noteCopy = locale === "bn"
    ? { period: "মাসিক", note: "নোট", hint: "একটি দিন চাপুন, তারপর নোট লিখুন। এটি ড্যাশবোর্ডে দেখা যাবে।", save: "নোট রাখুন", empty: "এই দিনে কোনো নোট নেই।", remove: "মুছুন" }
    : { period: "Period", note: "Note", hint: "Press a day, then write a reminder. It appears on the dashboard.", save: "Save note", empty: "No note on this day yet.", remove: "Remove" };
  const steps = locale === "bn"
    ? {
        start: "শুরুর তারিখ",
        end: "শেষের তারিখ",
        pick: "দিন বেছে নিন",
        needStart: "আগে শুরু বেছে নিন",
        open: "চলছে",
        stepStart: "১ · শুরুর দিন চাপুন, তারপর সেভ করুন। শেষ পরেও দেওয়া যায়।",
        stepEnd: "২ · এখনো চললে শেষ খালি রেখে সেভ করুন। শেষ হলে সেই দিন চাপুন।",
        ready: "দুই তারিখই দেওয়া আছে। সেভ করুন, অথবা শেষ বদলাতে অন্য দিন চাপুন।",
      }
    : {
        start: "Start date",
        end: "End date",
        pick: "Choose a day",
        needStart: "Set the start first",
        open: "Ongoing",
        stepStart: "1 · Tap the start day, then save. You can add the end later.",
        stepEnd: "2 · Leave the end empty while it continues, or tap the day it ends.",
        ready: "Both dates are set. Save them, or tap another day to change the end.",
      };
  const pretty = (iso: string) => new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));
  const chosenNotes = dayNotes.filter((item) => item.schedule_config.date === noteDay);

  return (
    <div className="mx-auto w-full min-w-0 max-w-md">
      <div className="mb-3 grid grid-cols-2 gap-2" role="tablist">
        <button type="button" className={`h-10 rounded-full text-sm transition ${mode === "period" ? "bg-plum text-white" : "bg-white/70"}`} onClick={() => setMode("period")}>{noteCopy.period}</button>
        <button type="button" className={`h-10 rounded-full text-sm transition ${mode === "note" ? "bg-plum text-white" : "bg-white/70"}`} onClick={() => setMode("note")}>{noteCopy.note}</button>
      </div>
      {mode === "period" && (
        <div className="mb-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.periodTitle}>
          <button type="button" role="radio" aria-checked={marking === "start"} className={`min-h-16 rounded-2xl px-3 py-2 text-left transition ${marking === "start" ? "bg-plum text-white" : "bg-white/80 text-ink"}`} onClick={() => onMarking("start")}>
            <span className={`block text-[0.68rem] ${marking === "start" ? "text-white/75" : "text-muted"}`}>{steps.start}</span>
            <span className="mt-1 block text-sm font-medium">{draftStart ? pretty(draftStart) : steps.pick}</span>
          </button>
          <button type="button" role="radio" aria-checked={marking === "end"} className={`min-h-16 rounded-2xl px-3 py-2 text-left transition disabled:opacity-50 ${marking === "end" ? "bg-plum text-white" : "bg-white/80 text-ink"}`} onClick={() => onMarking("end")} disabled={!draftStart}>
            <span className={`block text-[0.68rem] ${marking === "end" ? "text-white/75" : "text-muted"}`}>{t.markEnd}</span>
            <span className="mt-1 block text-sm font-medium">{draftEnd ? pretty(draftEnd) : draftStart ? steps.open : steps.needStart}</span>
          </button>
        </div>
      )}
      {mode === "period" && onDraftDates && (
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{steps.start}</span>
            <input
              className="h-11 rounded-2xl border border-line bg-white/90 px-3 text-sm outline-none"
              type="date"
              value={draftStart}
              max={today || undefined}
              onChange={(event) => {
                const next = event.target.value;
                onDraftDates(next, draftEnd && next && draftEnd < next ? "" : draftEnd);
                onMarking(next ? "end" : "start");
              }}
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{t.markEnd}</span>
            <input
              className="h-11 rounded-2xl border border-line bg-white/90 px-3 text-sm outline-none disabled:opacity-50"
              type="date"
              value={draftEnd}
              min={draftStart || undefined}
              max={today || undefined}
              disabled={!draftStart}
              onChange={(event) => onDraftDates(draftStart, event.target.value)}
            />
          </label>
        </div>
      )}
      {mode === "period" && continuing && (
        <p className="mb-2 rounded-2xl border border-rose/50 bg-rose/20 px-3 py-2 text-sm text-ink">{t.stillGoing}</p>
      )}
      <p className="mb-2 text-sm leading-relaxed">{mode === "note" ? noteCopy.hint : marking === "start" ? steps.stepStart : draftStart && draftEnd ? steps.ready : steps.stepEnd}</p>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="grid size-10 place-items-center rounded-full bg-white/70 text-lg transition active:scale-95" onClick={() => go(-1)} aria-label="Previous month">‹</button>
        <p className="min-w-0 px-2 text-center text-sm font-medium">{cursor ? monthLabel(cursor, locale) : ""}</p>
        <button type="button" className="grid size-10 place-items-center rounded-full bg-white/70 text-lg transition active:scale-95" onClick={() => go(1)} aria-label="Next month">›</button>
      </div>
      <div className="grid grid-cols-7 text-center text-[0.7rem] leading-none text-muted">
        {t.weekLetters.map((letter) => <span key={letter} className="min-w-0">{letter}</span>)}
      </div>
      <div
        key={cursor}
        className={`mt-2 grid grid-cols-7 justify-items-center gap-y-1.5 ${slide === "next" ? "calendar-next" : slide === "prev" ? "calendar-prev" : ""}`}
      >
        {cells.map((cell, index) => {
          const inDraft = liveDays.has(cell.key);
          const isStart = cell.key === draftStart || items.some((item) => !item.period_end && item.period_start === cell.key);
          const isEnd = Boolean(draftEnd) && cell.key === draftEnd;
          const isRecorded = recorded.has(cell.key);
          const isEstimated = estimated.has(cell.key);
          const phaseDay = !inDraft && !isRecorded && !isEstimated ? phaseOn(cell.key, summary?.phase, today) : null;
          const chanceDay = chanceOn(cell.key, summary?.phase);
          const rowStart = index % 7 === 0;
          const rowEnd = index % 7 === 6;
          const closeKey = draftEnd || today;
          const recordedStart = isRecorded && (rowStart || !recorded.has(shiftDay(cell.key, -1)));
          const recordedEnd = isRecorded && (rowEnd || !recorded.has(shiftDay(cell.key, 1)));
          const bar = inDraft
            ? `bg-rose/45 ${isStart || rowStart ? "rounded-l-full" : ""} ${cell.key === closeKey || rowEnd ? "rounded-r-full" : ""}`
            : isRecorded
              ? `bg-rose/35 ${recordedStart ? "rounded-l-full" : ""} ${recordedEnd ? "rounded-r-full" : ""}`
              : "";
          return (
            <div key={cell.key} className={`flex h-11 w-full min-w-0 items-center justify-center ${mode === "period" ? bar : ""} ${cell.inMonth ? "" : "opacity-40"}`}>
              <button
                type="button"
                onPointerDown={() => {
                  if (mode === "note") {
                    setNoteDay(cell.key);
                    return;
                  }
                  anchor.current = cell.key;
                  onDay(cell.key);
                }}
                onPointerEnter={(event) => {
                  if (mode === "note" || event.buttons !== 1 || !anchor.current || !onPreview) return;
                  const from = cell.key < anchor.current ? cell.key : anchor.current;
                  const to = cell.key < anchor.current ? anchor.current : cell.key;
                  onPreview(from, to === from ? "" : to);
                }}
                className={`relative grid aspect-square w-full max-w-10 place-items-center rounded-full text-sm transition duration-150 ease-out active:scale-95 ${mode === "note" && noteDay === cell.key ? "bg-plum font-semibold text-white" : isEnd ? "bg-plum font-semibold text-white shadow-sm ring-2 ring-white" : isStart ? "bg-plum font-semibold text-white shadow-sm" : isRecorded ? "bg-rose font-semibold text-plum" : isEstimated ? "bg-white/50" : phaseTone(phaseDay) || "bg-white/70"} ${chanceDay && mode === "period" ? "shadow-[inset_0_-3px_0_#E8A5CA]" : ""} ${cell.key === today && noteDay !== cell.key && !isStart && !isEnd ? "outline outline-[2.5px] outline-plum outline-offset-2" : ""}`}
                aria-pressed={mode === "note" ? noteDay === cell.key : inDraft || isRecorded}
                aria-label={`${cell.key}${cell.key === draftStart ? `, ${steps.start}` : ""}${cell.key === draftEnd ? `, ${steps.end}` : ""}`}
              >
                {cell.label}
                {noted.has(cell.key) && <span className={`absolute bottom-1 size-1.5 rounded-full ${(mode === "note" && noteDay === cell.key) || isStart || isEnd ? "bg-white" : "bg-plum"}`} />}
              </button>
            </div>
          );
        })}
      </div>
      <div className={compact ? "hidden" : "mt-3 flex flex-wrap gap-3 text-xs"}>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-plum" />{t.marked}</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-rose ring-1 ring-plum" />{t.recorded}</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-white/70" />{t.estimated}</span>
        {summary?.phase?.id === "follicular" && !summary.phase.ovulation_date && (
          <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-[#d7eee8]" />{t.phaseFollicular}</span>
        )}
        {summary?.phase?.chance?.window_start && (
          <span className="inline-flex items-center gap-2"><i className="h-3 w-3 border-b-2 border-[#E8A5CA]" />{t.chanceHigher}</span>
        )}
        {summary?.phase?.ovulation_date && (
          <>
            <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-[#d7eee8]" />{t.phaseFollicular}</span>
            <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-[#f3e4f6] ring-1 ring-plum" />{t.phaseOvulation}</span>
            <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-[#f8d5e8]" />{t.phaseLuteal}</span>
          </>
        )}
      </div>
      {mode === "note" && noteDay && (
        <form
          className="mt-4 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void saveNote();
          }}
        >
          <p className="text-sm font-medium">{noteDay}</p>
          {chosenNotes.length === 0 ? <p className="text-xs text-muted">{noteCopy.empty}</p> : (
            <ul className="grid gap-2">
              {chosenNotes.map((item) => (
                <li key={item.id} className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-white/80 px-3 py-2 text-sm">
                  <span className="min-w-0">{item.title}</span>
                  <button type="button" className="shrink-0 text-[#6e2e3c]" onClick={() => void removeNote(item.id)}>{noteCopy.remove}</button>
                </li>
              ))}
            </ul>
          )}
          <textarea value={noteText} onChange={(event) => setNoteText(event.target.value)} maxLength={80} required minLength={2} className="min-h-20 rounded-2xl border border-line bg-white/80 px-3 py-2 text-sm outline-none" aria-label={noteCopy.note} />
          <SaveError message={noteError} />
          <button type="submit" disabled={noteSaving || noteText.trim().length < 2} className="h-11 rounded-full bg-plum px-4 text-sm text-white disabled:opacity-50">{noteCopy.save}</button>
        </form>
      )}
      <div className={mode === "note" || (compact && !draftStart) ? "hidden" : `${compact ? "mt-3" : "sticky bottom-24 z-20 mt-4 lg:static"} flex flex-wrap items-center gap-2 rounded-2xl bg-card/95 py-2`}>
        <button type="button" className="h-11 min-w-0 flex-1 rounded-full bg-plum px-3 text-xs text-white disabled:opacity-50 sm:px-5 sm:text-sm" disabled={saving} onClick={onSave}>
          {continuing ? t.saveStartOnly : `${t.saveOnCalendar}${count > 0 ? ` · ${count} ${count === 1 ? t.dayOne : t.daysMarked}` : ""}`}
        </button>
        {continuing && onStopToday && (
          <button type="button" className="h-11 rounded-full bg-rose px-4 text-sm text-paper-ink disabled:opacity-50" disabled={saving || !draftStart} onClick={onStopToday}>
            {t.stopToday}
          </button>
        )}
        <button type="button" className="h-11 rounded-full bg-white/70 px-4 text-sm" onClick={onClear} disabled={!draftStart && !openSaved}>{t.clearMarks}</button>
      </div>
    </div>
  );
}

export function HomeCycleCalendar() {
  const t = useTrackingCopy();
  const [items, setItems] = useState<CycleItem[]>([]);
  const [summary, setSummary] = useState<CycleSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<CycleItem | null>(null);
  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");
  const [marking, setMarking] = useState<"start" | "end">("start");
  const [today, setToday] = useState("");

  async function load() {
    const [page, stats] = await Promise.all([
      accountFetch<Page>("/cycles?limit=100"),
      accountFetch<CycleSummary>("/cycles/summary"),
    ]);
    setItems(page.items);
    setSummary(stats);
    const open = page.items.find((item) => !item.period_end);
    if (open) {
      setEditing(open);
      setDraftStart(open.period_start);
      setDraftEnd("");
      setMarking("end");
    }
    rememberOpenPeriod(open ? { start: open.period_start, end: null } : null);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read after mount so the first paint matches the server HTML
    setToday(dhakaToday());
    void load().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Error"));
  }, []);

  async function persist(start: string, end: string | null, existing: CycleItem | null) {
    if (!start || (today && (start > today || (end && end > today))) || (end && end < start)) {
      setError(end && end < start ? t.endAfter : t.notFuture);
      return;
    }
    setSaving(true);
    setError("");
    setDraftStart(start);
    setDraftEnd(end ?? "");
    setMarking("end");
    try {
      const body = { period_start: start, period_end: end, flow_level: existing?.flow_level ?? "medium", pain_level: existing?.pain_level ?? 0, notes: existing?.notes ?? null };
      if (existing) await accountFetch(`/cycles/${existing.id}`, { method: "PATCH", body: JSON.stringify(body) });
      else await accountFetch("/cycles", { method: "POST", body: JSON.stringify(body) });
      if (end) {
        setEditing(null);
        setDraftStart("");
        setDraftEnd("");
        setMarking("start");
        rememberOpenPeriod(null);
      } else rememberOpenPeriod({ start, end: null });
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  function cycleCovering(day: string) {
    return items.find((item) => {
      const end = item.period_end ?? today;
      return Boolean(today) && day >= item.period_start && day <= end;
    }) ?? null;
  }

  function onDay(day: string) {
    if (today && day > today) {
      setError(t.notFuture);
      return;
    }
    setError("");
    const hit = cycleCovering(day);
    if (hit && (!editing || hit.id !== editing.id)) {
      setEditing(hit);
      setDraftStart(hit.period_start);
      setDraftEnd(hit.period_end ?? "");
      setMarking("end");
      return;
    }
    if (marking === "end") {
      if (!draftStart || day < draftStart) {
        setError(t.endAfter);
        return;
      }
      setDraftEnd(day);
      return;
    }
    setEditing(null);
    setDraftStart(day);
    if (draftEnd && day > draftEnd) setDraftEnd("");
    setMarking("end");
  }

  function onPreview(start: string, end: string) {
    if (today && (start > today || (end && end > today))) return;
    setDraftStart(start);
    setDraftEnd(end);
    setMarking("end");
  }

  return (
    <div>
      <SaveError message={error} />
      <CycleCalendar
        compact
        items={items}
        summary={summary}
        draftStart={draftStart}
        draftEnd={draftEnd}
        marking={marking}
        onMarking={setMarking}
        onDay={onDay}
        onPreview={onPreview}
        onDraftDates={(start, end) => {
          setDraftStart(start);
          setDraftEnd(end);
        }}
        onSave={() => {
          if (!draftStart) return;
          void persist(draftStart, draftEnd || null, editing);
        }}
        onStopToday={() => {
          if (!draftStart || !today) return;
          void persist(draftStart, today, editing);
        }}
        onClear={() => {
          setEditing(null);
          setDraftStart("");
          setDraftEnd("");
          setMarking("start");
          rememberOpenPeriod(null);
        }}
        saving={saving}
      />
    </div>
  );
}

export function CycleHistoryList({ items, onEdit, onDelete }: { items: CycleItem[]; onEdit: (item: CycleItem) => void; onDelete: (item: CycleItem) => void }) {
  const t = useTrackingCopy();
  const [month, setMonth] = useState("");
  const visible = items.filter((item) => !month || item.period_start.startsWith(month));
  if (items.length === 0) return <EmptyNote text={t.empty} />;
  return (
    <div className="grid gap-3">
      <label className="grid gap-1 text-sm"><span className="text-muted">{t.month}</span><input className={fieldClass} type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
      <ul className="grid gap-2">
        {visible.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-ivory px-3 py-2 text-sm">
            <span>{item.period_start}{item.period_end ? ` – ${item.period_end}` : ` – ${t.ongoing}`} · {t[item.flow_level]} · {t.pain} {item.pain_level}</span>
            <span className="flex gap-2">
              <button type="button" className="text-plum" onClick={() => onEdit(item)}>{t.edit}</button>
              <button type="button" className="text-[#6e2e3c]" onClick={() => onDelete(item)}>{t.remove}</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function inclusiveDays(start: string, end: string) {
  if (!start || !end || end < start) return 0;
  return eachDate(start, end).length;
}

function cycleSlices(phase: CyclePhase | null | undefined, cycleDay: number | null) {
  if (!phase?.cycle_start || !phase.bleed_end || phase.bleed_end < phase.cycle_start) return null;
  const bleed = inclusiveDays(phase.cycle_start, phase.bleed_end);
  const slices: { key: PhaseId; days: number; color: string }[] = [{ key: "menstrual", days: bleed, color: "#E8A5CA" }];
  const dated = phase.ovulation_date && phase.next_period_date && phase.ovulation_date > phase.bleed_end && phase.next_period_date > phase.ovulation_date;
  if (dated && phase.ovulation_date && phase.next_period_date) {
    const follicular = inclusiveDays(addDays(phase.bleed_end, 1), addDays(phase.ovulation_date, -1));
    const luteal = inclusiveDays(addDays(phase.ovulation_date, 1), addDays(phase.next_period_date, -1));
    if (follicular > 0) slices.push({ key: "follicular", days: follicular, color: "#b7ddd4" });
    slices.push({ key: "ovulation", days: 1, color: "#c9a6e0" });
    if (luteal > 0) slices.push({ key: "luteal", days: luteal, color: "#f3c4dc" });
  } else if (cycleDay != null && cycleDay > bleed) {
    slices.push({ key: "follicular", days: cycleDay - bleed, color: "#b7ddd4" });
  }
  const total = slices.reduce((sum, slice) => sum + slice.days, 0);
  if (total < 1) return null;
  return { slices, total, dated: Boolean(dated) };
}

function CycleRing({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  const picture = cycleSlices(summary?.phase, summary?.current_cycle_day ?? null);
  if (!picture) return <EmptyNote text={t.emptyPeriod} />;
  const { slices, total, dated } = picture;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const day = summary?.current_cycle_day;
  const markerDay = day == null ? null : Math.min(Math.max(day, 1), total);
  const angle = markerDay == null ? 0 : ((markerDay - 0.5) / total) * Math.PI * 2 - Math.PI / 2;
  const markerX = 80 + radius * Math.cos(angle);
  const markerY = 80 + radius * Math.sin(angle);
  const caption = slices.map((slice) => `${phaseLabel(slice.key, t)} ${slice.days}`).join(", ");
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
      <svg viewBox="0 0 160 160" className="mx-auto size-36" role="img" aria-label={`${t.ringTitle}. ${caption}`}>
        <g transform="rotate(-90 80 80)">
          {slices.map((slice, index) => {
            const length = (slice.days / total) * circumference;
            const cursor = (slices.slice(0, index).reduce((sum, prev) => sum + prev.days, 0) / total) * circumference;
            const dash = Math.max(length - (slices.length > 1 ? 3 : 0), 0);
            const ring = (
              <circle key={slice.key} cx="80" cy="80" r={radius} fill="none" stroke={slice.color} strokeWidth="14" strokeDasharray={`${dash} ${circumference - dash}`} strokeDashoffset={-cursor} />
            );
            return ring;
          })}
        </g>
        {markerDay != null && <circle cx={markerX} cy={markerY} r="5" fill="#43263F" stroke="#fff" strokeWidth="2" />}
        <text x="80" y="84" textAnchor="middle" fill="#251D26" fontSize="28" fontFamily="var(--font-body)">{day ?? "—"}</text>
        <text x="80" y="102" textAnchor="middle" fill="#736875" fontSize="11" fontFamily="var(--font-body)">{t.dayOne}</text>
      </svg>
      <div className="grid gap-2.5">
        <p className="text-sm font-medium text-ink">{t.cycleDay}: {day ?? "—"}</p>
        {slices.map((slice) => (
          <p key={slice.key} className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: slice.color }} />{phaseLabel(slice.key, t)}{dated ? ` · ${t.estimated}` : ""}</span>
            <span className="text-muted">{slice.days} {t.days}</span>
          </p>
        ))}
        {!dated && <p className="text-xs leading-relaxed text-muted">{t.notDated}</p>}
        {dated && <p className="text-xs leading-relaxed text-muted">{t.phaseEstimate}</p>}
      </div>
    </div>
  );
}

function PeriodLengthChart({ items }: { items: CycleItem[] }) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const rows = items
    .filter((item) => item.period_end && item.period_end >= item.period_start)
    .sort((a, b) => a.period_start.localeCompare(b.period_start))
    .slice(-8)
    .map((item) => {
      const days = inclusiveDays(item.period_start, item.period_end ?? item.period_start);
      return {
        name: item.period_start.slice(5),
        days,
        start: item.period_start,
        end: item.period_end,
        unusual: days > 10,
      };
    });
  if (rows.length === 0) return <EmptyNote text={t.emptyPeriod} />;
  const unusual = rows.filter((row) => row.unusual);
  return (
    <div className="grid gap-3">
      <div className="h-52 min-w-0 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows}>
            <CartesianGrid vertical={false} stroke="#ECE4E9" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#736875", fontFamily: "var(--font-body)" }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11, fill: "#736875", fontFamily: "var(--font-body)" }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(value) => [`${value} ${t.days}`, t.periodChart]}
              labelFormatter={(_, payload) => {
                const row = payload?.[0]?.payload as { start?: string; end?: string } | undefined;
                return row?.start && row?.end ? `${row.start} – ${row.end}` : "";
              }}
            />
            <Bar dataKey="days" fill="#EBC4D2" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {unusual.length > 0 && (
        <p className="text-xs text-muted">
          {locale === "bn" ? "অস্বাভাবিক দীর্ঘ লগ পর্যালোচনার জন্য চিহ্নিত:" : "Long logs flagged for your review:"}{" "}
          {unusual.map((row) => `${row.start} (${row.days}d)`).join(", ")}
        </p>
      )}
    </div>
  );
}

function CycleGapChart({ lengths }: { lengths: number[] }) {
  const t = useTrackingCopy();
  if (lengths.length === 0) return <EmptyNote text={t.notEnough} />;
  const rows = lengths.slice(-8).map((length, index) => ({ name: String(index + 1), days: length }));
  return (
    <div className="h-52 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows}>
          <defs>
            <linearGradient id="cycleGapFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DCCCE7" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#DCCCE7" stopOpacity={0.12} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#ECE4E9" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#736875", fontFamily: "var(--font-body)" }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11, fill: "#736875", fontFamily: "var(--font-body)" }} axisLine={false} tickLine={false} />
          <Tooltip formatter={(value) => [`${value} ${t.days}`, t.cycleChart]} />
          <Area type="monotone" dataKey="days" stroke="#69405F" fill="url(#cycleGapFill)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function FlowPainChart({ items }: { items: CycleItem[] }) {
  const t = useTrackingCopy();
  if (items.length === 0) return <EmptyNote text={t.emptyPeriod} />;
  const counts = { light: 0, medium: 0, heavy: 0 };
  items.forEach((item) => { counts[item.flow_level] += 1; });
  const widest = Math.max(1, counts.light, counts.medium, counts.heavy);
  const recent = [...items].sort((a, b) => a.period_start.localeCompare(b.period_start)).slice(-8);
  const flowRows = [
    ["light", t.light, counts.light, "#f8d5e8"],
    ["medium", t.medium, counts.medium, "#E8A5CA"],
    ["heavy", t.heavy, counts.heavy, "#9F78D2"],
  ] as const;
  return (
    <div className="grid gap-4">
      <ul className="grid gap-2">
        {flowRows.map(([key, label, count, color]) => (
          <li key={key} className="grid grid-cols-[4.5rem_minmax(0,1fr)_1.5rem] items-center gap-2 text-sm">
            <span>{label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-ivory">
              <span className="block h-full rounded-full" style={{ width: `${(count / widest) * 100}%`, background: color }} />
            </span>
            <span className="text-right text-muted">{count}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-end gap-3 overflow-x-auto">
        {recent.map((item) => (
          <div key={item.id} className="grid justify-items-center gap-1 text-[11px] text-muted">
            <span className="w-5 rounded-full bg-plum" style={{ height: 8 + item.pain_level * 7 }} title={`${t.pain} ${item.pain_level}`} />
            <span>{item.pain_level}</span>
            <span>{item.period_start.slice(5)}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">{t.pain} 0–10</p>
    </div>
  );
}

function CycleDiagrams({ items, summary }: { items: CycleItem[]; summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Panel title={t.periodChart}><PeriodLengthChart items={items} /></Panel>
      <Panel title={t.cycleChart}>
        <CycleGapChart lengths={summary?.cycle_lengths ?? []} />
        <p className="mt-2 text-xs text-muted">{t.statsNote}</p>
      </Panel>
      <Panel title={t.flowChart}><FlowPainChart items={items} /></Panel>
    </div>
  );
}

export function PeriodTracker() {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const [items, setItems] = useState<CycleItem[]>([]);
  const [summary, setSummary] = useState<CycleSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<CycleItem | null>(null);
  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");
  const [marking, setMarking] = useState<"start" | "end">("start");
  const [flow, setFlow] = useState<"light" | "medium" | "heavy">("medium");
  const [pain, setPain] = useState(0);
  const [notes, setNotes] = useState("");
  const [today, setToday] = useState("");
  const [ready, setReady] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [page, stats] = await Promise.all([
        accountFetch<Page>("/cycles?limit=100"),
        accountFetch<CycleSummary>("/cycles/summary"),
      ]);
      setItems(page.items);
      setSummary(stats);
      const open = page.items.find((item) => !item.period_end);
      rememberOpenPeriod(open ? { start: open.period_start, end: null } : null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setLoading(false);
      setReady(true);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read after mount so the first paint matches the server HTML
    setToday(dhakaToday());
    void load();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const open = items.find((item) => !item.period_end);
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
      setEditing(open);
      setDraftStart(open.period_start);
      setDraftEnd("");
      setFlow(open.flow_level);
      setPain(open.pain_level);
      setNotes(open.notes ?? "");
      setMarking("end");
      return;
    }
    const local = readOpenPeriod();
    if (!local) return;
    setEditing(null);
    setDraftStart(local.start);
    setDraftEnd(local.end ?? "");
    setMarking("end");
  }, [items, ready]);

  function fillFrom(item: CycleItem) {
    setEditing(item);
    setDraftStart(item.period_start);
    setDraftEnd(item.period_end ?? "");
    setFlow(item.flow_level);
    setPain(item.pain_level);
    setNotes(item.notes ?? "");
    setMarking("end");
    setError("");
  }

  function clearDraft() {
    setError("");
    setEditing(null);
    setDraftStart("");
    setDraftEnd("");
    setMarking("start");
    setFlow("medium");
    setPain(0);
    setNotes("");
    rememberOpenPeriod(null);
  }

  function cycleCovering(day: string) {
    return items.find((item) => {
      const end = item.period_end ?? today;
      return Boolean(today) && day >= item.period_start && day <= end;
    }) ?? null;
  }

  function onDay(day: string) {
    if (today && day > today) {
      setError(t.notFuture);
      return;
    }
    setError("");
    const hit = cycleCovering(day);
    if (hit && (!editing || hit.id !== editing.id)) {
      fillFrom(hit);
      return;
    }
    if (marking === "end") {
      if (!draftStart || day < draftStart) {
        setError(t.endAfter);
        return;
      }
      setDraftEnd(day);
      return;
    }
    setEditing(null);
    setDraftStart(day);
    if (draftEnd && day > draftEnd) setDraftEnd("");
    setFlow("medium");
    setPain(0);
    setNotes("");
    setMarking("end");
  }

  function onPreview(start: string, end: string) {
    if (today && (start > today || (end && end > today))) return;
    setError("");
    setDraftStart(start);
    setDraftEnd(end);
    setMarking("end");
  }

  async function persist(start: string, end: string | null, existing: CycleItem | null) {
    const problem = periodDateProblem(start, end, today);
    if (problem) {
      setError(t[problem]);
      return;
    }
    setSaving(true);
    setError("");
    setDraftStart(start);
    setDraftEnd(end ?? "");
    setMarking("end");
    const body = { period_start: start, period_end: end, flow_level: flow, pain_level: pain, notes: notes || null };
    try {
      if (existing) await accountFetch(`/cycles/${existing.id}`, { method: "PATCH", body: JSON.stringify(body) });
      else await accountFetch("/cycles", { method: "POST", body: JSON.stringify(body) });
      if (end) clearDraft();
      else {
        setDraftStart(start);
        setDraftEnd("");
        setMarking("end");
        rememberOpenPeriod({ start, end: null });
      }
      await load();
    } catch (reason) {
      setDraftStart(start);
      setDraftEnd(end ?? "");
      setMarking("end");
      if (!existing) setEditing(null);
      rememberOpenPeriod({ start, end });
      setError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  // Typed dates skip the calendar's own checks, so show the problem before save is pressed.
  const typed = draftStart || draftEnd ? periodDateProblem(draftStart, draftEnd || null, today) : null;

  async function save(endOn?: string) {
    const end = endOn ?? (draftEnd || null);
    await persist(draftStart, end, editing);
  }

  return (
    <div className="page-in mx-auto grid w-full max-w-[1280px] gap-5 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.85rem,4vw,2.5rem)] tracking-tight text-ink">
            {locale === "bn" ? "আপনার চক্র" : "Your Cycle"}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {locale === "bn" ? "নিজের ছন্দ বুঝুন, এক লগে এক ধাপ।" : "Understand your rhythm, one log at a time."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="hr-cta hr-cta-primary"
            onClick={() => {
              clearDraft();
              setMarking("start");
              document.getElementById("cycle-calendar")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {t.logPeriod}
          </button>
          <Link href={`/health-library/${locale === "bn" ? "bn-irregular" : "en-irregular"}`} className="text-sm font-medium text-plum underline-offset-4 hover:underline">
            {locale === "bn" ? "অনিয়মিত মাসিক" : "Learn about irregular periods"}
          </Link>
        </div>
      </div>
      {loading && <LoadingNote text={t.loading} />}
      <DoctorHint summary={summary} />
      <CyclePredictionNotice summary={summary} />
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
        <div id="cycle-calendar" className="mx-auto w-full min-w-0 max-w-md self-start lg:mx-0">
          <Panel title={t.month} tone="gradient">
            <SaveError message={typed ? t[typed] : error} />
            <CycleCalendar
              items={items}
              summary={summary}
              draftStart={draftStart}
              draftEnd={draftEnd}
              marking={marking}
              onMarking={setMarking}
              onDay={onDay}
              onPreview={onPreview}
              onDraftDates={(start, end) => {
                setError("");
                setDraftStart(start);
                setDraftEnd(end);
                if (start) setMarking("end");
              }}
              onSave={() => {
                void save();
              }}
              onStopToday={() => {
                void save(today);
              }}
              onClear={clearDraft}
              saving={saving}
            />
          </Panel>
        </div>
        <div className="grid min-w-0 gap-4">
          <Panel title={t.ringTitle}><CycleRing summary={summary} /></Panel>
          <Panel title={t.history}>
            <CycleHistoryList
              items={items}
              onEdit={(item) => {
                fillFrom(item);
                document.getElementById("cycle-calendar")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              onDelete={(item) => {
                void accountFetch(`/cycles/${item.id}`, { method: "DELETE" }).then(load).catch((reason: unknown) => {
                  setError(reason instanceof Error ? reason.message : "Error");
                });
              }}
            />
            <button type="button" className="hr-cta hr-cta-secondary mt-4 w-full sm:w-fit" onClick={() => void trackingDownload("/reports/export", { kind: "cycle", range_days: 90, format: "csv" })}>
              {t.csv}
            </button>
          </Panel>
        </div>
      </div>
      <section className="grid gap-3">
        <h2 className="text-xl tracking-tight text-ink">{locale === "bn" ? "বিশ্লেষণ" : "Analytics"}</h2>
        <CycleDiagrams items={items} summary={summary} />
      </section>
      <details className="hr-surface rounded-[1.25rem] p-5">
        <summary className="cursor-pointer text-sm font-medium text-ink">
          {locale === "bn" ? "পর্যায় ও সুযোগ সম্পর্কে আরও" : "More about phases and chance"}
        </summary>
        <div className="mt-4 grid gap-4">
          <CyclePhaseCard summary={summary} detailed />
          <CycleStatsCard summary={summary} />
        </div>
      </details>
    </div>
  );
}

function monthLabel(cursor: string, locale: string) {
  const [year, month] = cursor.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" });
}

function shiftDay(day: string, delta: number) {
  const [year, month, date] = day.split("-").map(Number);
  const next = new Date(year, month - 1, date + delta);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
}

function shiftMonth(cursor: string, delta: number) {
  const [year, month] = cursor.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
