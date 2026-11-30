"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/components/providers";
import { accountFetch } from "@/lib/api/account";
import { dhakaToday, eachDate, monthCells, periodDays, readOpenPeriod, rememberOpenPeriod, trackingDownload, type CycleItem, type CycleSummary } from "@/lib/tracking";
import { EmptyNote, LoadingNote, MetricStrip, Notice, PageHeading, Panel, SaveError, fieldClass, useTrackingCopy } from "./ui";

type Page = { items: CycleItem[]; total: number };

export function CyclePredictionNotice({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  if (!summary) return null;
  if (!summary.prediction) return <Notice>{summary.prediction_note ?? t.notEnough}</Notice>;
  return (
    <Notice>
      {summary.prediction.earliest} – {summary.prediction.latest}. {summary.prediction.label} ±{summary.prediction.uncertainty_days} {t.days}.
    </Notice>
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
      <label className="grid gap-1 text-sm"><span className="text-muted">{t.end}</span><input className={fieldClass} type="date" min={start || undefined} value={end} onChange={(event) => onEnd(event.target.value)} /></label>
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
  onSave,
  onClear,
  saving,
}: {
  items: CycleItem[];
  summary: CycleSummary | null;
  draftStart: string;
  draftEnd: string;
  marking: "start" | "end";
  onMarking: (mode: "start" | "end") => void;
  onDay: (day: string) => void;
  onSave: () => void;
  onClear: () => void;
  saving: boolean;
}) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const [today, setToday] = useState("");
  const [cursor, setCursor] = useState("");
  useEffect(() => {
    const now = dhakaToday();
    setToday(now);
    setCursor(now.slice(0, 7));
  }, []);
  useEffect(() => {
    if (draftStart) setCursor(draftStart.slice(0, 7));
  }, [draftStart]);
  const cells = cursor ? monthCells(Number(cursor.slice(0, 4)), Number(cursor.slice(5, 7)) - 1) : [];
  const recorded = useMemo(() => {
    const days = new Set<string>();
    items.forEach((item) => {
      if (!item.period_end) return;
      periodDays(item.period_start, item.period_end, today).forEach((day) => days.add(day));
    });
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
    items.filter((item) => !item.period_end).forEach((item) => periodDays(item.period_start, null, today).forEach((day) => days.add(day)));
    if (draftStart) periodDays(draftStart, draftEnd || null, today).forEach((day) => days.add(day));
    return days;
  }, [draftEnd, draftStart, items, today]);
  const count = liveDays.size;
  const continuing = Boolean(draftStart) && !draftEnd;
  const prompt = draftStart ? t.tapEnd : t.tapStart;

  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.periodTitle}>
        <button type="button" role="radio" aria-checked={marking === "start"} className={`h-10 rounded-full text-sm transition ${marking === "start" ? "bg-plum text-white" : "bg-white/70"}`} onClick={() => onMarking("start")}>{t.markStart}</button>
        <button type="button" role="radio" aria-checked={marking === "end"} className={`h-10 rounded-full text-sm transition ${marking === "end" ? "bg-plum text-white" : "bg-white/70"}`} onClick={() => onMarking("end")} disabled={!draftStart}>{t.markEnd}</button>
      </div>
      <p className="mb-3 text-sm leading-relaxed">{prompt}{continuing ? ` ${t.stillGoing}` : ""}</p>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className="grid size-9 place-items-center rounded-full bg-white/70 text-lg" onClick={() => setCursor(shiftMonth(cursor, -1))} aria-label="Previous month">‹</button>
        <p className="text-sm font-medium">{cursor ? monthLabel(cursor, locale) : ""}</p>
        <button type="button" className="grid size-9 place-items-center rounded-full bg-white/70 text-lg" onClick={() => setCursor(shiftMonth(cursor, 1))} aria-label="Next month">›</button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] text-muted">
        {t.weekLetters.map((letter) => <span key={letter}>{letter}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {cells.map((cell, index) => {
          const inDraft = liveDays.has(cell.key);
          const isStart = cell.key === draftStart || items.some((item) => !item.period_end && item.period_start === cell.key);
          const isEnd = Boolean(draftEnd) && cell.key === draftEnd;
          const isRecorded = recorded.has(cell.key);
          const isEstimated = estimated.has(cell.key);
          const rowStart = index % 7 === 0;
          const rowEnd = index % 7 === 6;
          const closeKey = draftEnd || today;
          const bar = inDraft
            ? `bg-white/80 ${isStart || rowStart ? "rounded-l-full" : ""} ${cell.key === closeKey || rowEnd ? "rounded-r-full" : ""}`
            : "";
          return (
            <div key={cell.key} className={`flex min-h-12 items-center ${bar} ${cell.inMonth ? "" : "opacity-40"}`}>
              <button
                type="button"
                onClick={() => onDay(cell.key)}
                className={`mx-auto grid size-11 place-items-center rounded-full text-sm transition active:scale-90 ${isStart || isEnd ? "bg-plum font-semibold text-white shadow-sm" : isRecorded ? "bg-white font-semibold text-plum" : isEstimated ? "bg-white/50" : "bg-white/30"} ${cell.key === today && !isStart && !isEnd ? "ring-2 ring-plum" : ""}`}
                aria-pressed={inDraft || isRecorded}
                aria-label={isStart ? `${cell.key} ${t.start}` : isEnd ? `${cell.key} ${t.end}` : cell.key}
              >
                {cell.label}
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-plum" />{t.marked}</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-white ring-1 ring-plum" />{t.recorded}</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-white/70" />{t.estimated}</span>
      </div>
      <div className="sticky bottom-24 z-20 mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-card/95 py-2 lg:static">
        <button type="button" className="h-11 flex-1 rounded-full bg-plum px-5 text-sm text-white disabled:opacity-50" disabled={!draftStart || saving} onClick={onSave}>
          {continuing ? t.stopToday : `${t.saveOnCalendar}${count > 0 ? ` · ${count} ${count === 1 ? t.dayOne : t.daysMarked}` : ""}`}
        </button>
        <button type="button" className="h-11 rounded-full bg-white/70 px-4 text-sm" onClick={onClear} disabled={!draftStart}>{t.clearMarks}</button>
      </div>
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

export function PeriodTracker() {
  const t = useTrackingCopy();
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
    setToday(dhakaToday());
    void load();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const open = items.find((item) => !item.period_end);
    if (open) {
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
  }

  function clearDraft() {
    setEditing(null);
    setDraftStart("");
    setDraftEnd("");
    setMarking("start");
    setFlow("medium");
    setPain(0);
    setNotes("");
    rememberOpenPeriod(null);
  }

  function onDay(day: string) {
    if (today && day > today) {
      setError(t.notFuture);
      return;
    }
    if (draftStart && !editing?.period_end) {
      if (day < draftStart) {
        setError(t.tapEnd);
        return;
      }
      void persist(draftStart, day, editing);
      return;
    }
    const closed = items.find((item) => item.period_end && day >= item.period_start && day <= item.period_end);
    if (closed) {
      fillFrom(closed);
      return;
    }
    if (editing?.period_end && draftStart && day >= draftStart) {
      setDraftEnd(day);
      setMarking("end");
      return;
    }
    void persist(day, null, null);
  }

  async function persist(start: string, end: string | null, existing: CycleItem | null) {
    if (!start) return;
    if (end && end < start) {
      setError(t.tapEnd);
      return;
    }
    if (today && (start > today || (end && end > today))) {
      setError(t.notFuture);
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

  async function save(endOn?: string) {
    if (!draftStart) return;
    const end = endOn ?? (draftEnd || null);
    await persist(draftStart, end, editing);
  }

  return (
    <div className="grid gap-4 pb-8">
      <PageHeading title={t.periodTitle} lede={t.periodLede} />
      {loading && <LoadingNote text={t.loading} />}
      <SaveError message={error} />
      <CyclePredictionNotice summary={summary} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={t.month} tone="gradient">
          <CycleCalendar
            items={items}
            summary={summary}
            draftStart={draftStart}
            draftEnd={draftEnd}
            marking={marking}
            onMarking={setMarking}
            onDay={onDay}
            onSave={() => {
              if (draftStart && !draftEnd) {
                if (today) void save(today);
                return;
              }
              void save();
            }}
            onClear={clearDraft}
            saving={saving}
          />
        </Panel>
        <Panel title={editing ? t.edit : t.logPeriod}>
          <PeriodEntryDialog
            editing={Boolean(editing)}
            start={draftStart}
            end={draftEnd}
            flow={flow}
            pain={pain}
            notes={notes}
            onStart={(value) => {
              setDraftStart(value);
              if (draftEnd && value && draftEnd < value) setDraftEnd("");
              setMarking(value ? "end" : "start");
            }}
            onEnd={(value) => {
              setDraftEnd(value);
              setMarking("end");
            }}
            onFlow={setFlow}
            onPain={setPain}
            onNotes={setNotes}
            onSave={save}
            onCancel={editing ? clearDraft : undefined}
          />
        </Panel>
      </div>
      <CycleStatsCard summary={summary} />
      <Panel title={t.history}>
        <CycleHistoryList
          items={items}
          onEdit={fillFrom}
          onDelete={(item) => {
            void accountFetch(`/cycles/${item.id}`, { method: "DELETE" }).then(load).catch((reason: unknown) => {
              setError(reason instanceof Error ? reason.message : "Error");
            });
          }}
        />
        <button type="button" className="mt-4 h-10 rounded-full bg-mint px-4 text-sm text-plum" onClick={() => void trackingDownload("/reports/export", { kind: "cycle", range_days: 90, format: "csv" })}>
          {t.csv}
        </button>
      </Panel>
    </div>
  );
}

function monthLabel(cursor: string, locale: string) {
  const [year, month] = cursor.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" });
}

function shiftMonth(cursor: string, delta: number) {
  const [year, month] = cursor.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
