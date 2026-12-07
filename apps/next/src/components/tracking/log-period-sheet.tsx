"use client";

import { useEffect, useId, useRef, useState } from "react";
import { accountFetch } from "@/lib/api/account";
import { dhakaToday, rememberOpenPeriod, type CycleItem } from "@/lib/tracking";
import { SaveError, fieldClass, useTrackingCopy } from "./ui";

function FlowSelector({ value, onChange }: { value: string; onChange: (value: "light" | "medium" | "heavy") => void }) {
  const t = useTrackingCopy();
  const options = [["light", t.light], ["medium", t.medium], ["heavy", t.heavy]] as const;
  return (
    <div className="flex gap-2" role="radiogroup" aria-label={t.flow}>
      {options.map(([key, label]) => (
        <button key={key} type="button" role="radio" aria-checked={value === key} className={`h-10 rounded-full px-4 text-sm ${value === key ? "bg-plum text-white" : "bg-secondary"}`} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function PainLevelSlider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const t = useTrackingCopy();
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{t.pain}: {value}</span>
      <input type="range" min={0} max={10} value={value} aria-valuemin={0} aria-valuemax={10} aria-valuenow={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export function LogPeriodSheet({
  open,
  onClose,
  onSaved,
  editing = null,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  editing?: CycleItem | null;
}) {
  const t = useTrackingCopy();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [flow, setFlow] = useState<"light" | "medium" | "heavy">("medium");
  const [pain, setPain] = useState(0);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
    setError("");
    setDone(false);
    setStart(editing?.period_start ?? dhakaToday());
    setEnd(editing?.period_end ?? "");
    setFlow(editing?.flow_level ?? "medium");
    setPain(editing?.pain_level ?? 0);
    setNotes(editing?.notes ?? "");
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("input, button")?.focus();
    }, 20);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [editing, onClose, open]);

  if (!open) return null;

  async function save() {
    if (!start) {
      setError(t.notFuture);
      return;
    }
    const today = dhakaToday();
    if (start > today || (end && end > today)) {
      setError(t.notFuture);
      return;
    }
    if (end && end < start) {
      setError(t.endAfter);
      return;
    }
    setSaving(true);
    setError("");
    const body = {
      period_start: start,
      period_end: end || null,
      flow_level: flow,
      pain_level: pain,
      notes: notes || null,
    };
    try {
      if (editing) await accountFetch(`/cycles/${editing.id}`, { method: "PATCH", body: JSON.stringify(body) });
      else await accountFetch("/cycles", { method: "POST", body: JSON.stringify(body) });
      rememberOpenPeriod(end ? null : { start, end: null });
      setDone(true);
      await onSaved();
      window.setTimeout(() => onClose(), 500);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="hr-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button type="button" className="absolute inset-0 bg-ink/35" aria-label={t.cancel} onClick={onClose} />
      <div ref={panelRef} className="hr-sheet-panel relative z-10 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs tracking-[0.14em] text-muted uppercase">{editing ? t.edit : t.logPeriod}</p>
            <h2 id={titleId} className="mt-1 text-xl tracking-tight text-ink">{t.periodTitle}</h2>
          </div>
          <button type="button" className="hr-nav-icon size-10" onClick={onClose} aria-label={t.cancel}>
            ×
          </button>
        </div>
        <form
          className="mt-5 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <p className="rounded-2xl border border-line bg-secondary/70 px-3 py-2 text-sm text-muted">{t.periodLede}</p>
          <label className="grid gap-1.5 text-sm">
            <span className="text-muted">1 · {t.start}</span>
            <input className={fieldClass} type="date" required value={start} max={dhakaToday()} onChange={(event) => setStart(event.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="text-muted">2 · {t.markEnd}</span>
            <input className={fieldClass} type="date" min={start || undefined} max={dhakaToday()} value={end} onChange={(event) => setEnd(event.target.value)} />
            <span className="text-xs text-muted">{t.endOptional}</span>
          </label>
          {!end && start && (
            <p className="rounded-2xl border border-rose/40 bg-rose/15 px-3 py-2 text-sm text-ink">{t.stillGoing}</p>
          )}
          {start && !end && (
            <button
              type="button"
              className="hr-cta hr-cta-secondary w-full sm:w-fit"
              onClick={() => setEnd(dhakaToday())}
            >
              {t.stopToday}
            </button>
          )}
          <details className="rounded-2xl border border-line bg-secondary px-3 py-2">
            <summary className="cursor-pointer py-2 text-sm text-muted">{t.optionalDetails}</summary>
            <div className="grid gap-3 pt-2 pb-2">
              <FlowSelector value={flow} onChange={setFlow} />
              <PainLevelSlider value={pain} onChange={setPain} />
              <label className="grid gap-1 text-sm">
                <span className="text-muted">{t.notes}</span>
                <textarea className="min-h-20 rounded-2xl border border-line bg-surface px-3 py-2 text-sm" value={notes} onChange={(event) => setNotes(event.target.value)} />
              </label>
            </div>
          </details>
          <SaveError message={error} />
          {done && <p className="text-sm text-plum">{t.saved}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={saving || !start} className="hr-cta hr-cta-primary disabled:opacity-50">
              {saving ? t.loading : editing ? t.edit : t.save}
            </button>
            <button type="button" className="hr-cta hr-cta-secondary" onClick={onClose}>
              {t.cancel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
