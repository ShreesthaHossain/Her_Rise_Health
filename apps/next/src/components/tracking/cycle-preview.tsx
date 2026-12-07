"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/components/providers";
import { accountFetch } from "@/lib/api/account";
import { chanceOn, dhakaToday, eachDate, monthCells, periodDays, phaseOn, phaseTone, type CycleItem, type CycleSummary } from "@/lib/tracking";
import { EmptyNote, LoadingNote, SaveError, useTrackingCopy } from "./ui";

function monthLabel(cursor: string, locale: string) {
  const [year, month] = cursor.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" });
}

function shiftMonth(cursor: string, delta: number) {
  const [year, month] = cursor.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function cycleOnDay(items: CycleItem[], day: string, today: string) {
  return (
    items.find((item) => {
      const end = item.period_end ?? today;
      return day >= item.period_start && day <= end;
    }) ?? null
  );
}

function shortRange(item: CycleItem, locale: string, ongoing: string) {
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00`));
  if (!item.period_end) return `${fmt(item.period_start)} · ${ongoing}`;
  return `${fmt(item.period_start)} – ${fmt(item.period_end)}`;
}

export function CyclePreviewCalendar({
  refreshKey = 0,
  onEditCycle,
  onLogPeriod,
}: {
  refreshKey?: number;
  onEditCycle?: (item: CycleItem) => void;
  onLogPeriod?: () => void;
}) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const [items, setItems] = useState<CycleItem[]>([]);
  const [summary, setSummary] = useState<CycleSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [today, setToday] = useState("");
  const [cursor, setCursor] = useState("");

  useEffect(() => {
    const now = dhakaToday();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read after mount so the first paint matches the server HTML
    setToday(now);
    setCursor(now.slice(0, 7));
  }, []);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts a load when its inputs change
    setLoading(true);
    Promise.all([
      accountFetch<{ items: CycleItem[] }>("/cycles?limit=100"),
      accountFetch<CycleSummary>("/cycles/summary"),
    ])
      .then(([page, stats]) => {
        if (!active) return;
        setItems(page.items);
        setSummary(stats);
        setError("");
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const cells = cursor ? monthCells(Number(cursor.slice(0, 4)), Number(cursor.slice(5, 7)) - 1) : [];
  const recorded = useMemo(() => {
    const days = new Set<string>();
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

  const recent = items.slice(0, 4);
  const canEdit = Boolean(onEditCycle);

  function openDay(day: string) {
    if (!onEditCycle || !today) return;
    const hit = cycleOnDay(items, day, today);
    if (hit) onEditCycle(hit);
  }

  return (
    <section className="hr-surface rounded-[1.5rem] p-4 text-ink sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-medium tracking-tight">{locale === "bn" ? "চক্রের পূর্বরূপ" : "Cycle preview"}</h2>
        <div className="flex flex-wrap items-center gap-3">
          {onLogPeriod && (
            <button type="button" className="text-sm font-medium text-plum underline-offset-4 hover:underline" onClick={onLogPeriod}>
              {t.logPeriod}
            </button>
          )}
          <Link href="/dashboard/period-tracker" className="text-sm font-medium text-plum underline-offset-4 hover:underline">
            {locale === "bn" ? "পূর্ণ ক্যালেন্ডার" : "View calendar"}
          </Link>
        </div>
      </div>
      {loading && <div className="mt-4"><LoadingNote text={t.loading} /></div>}
      <SaveError message={error} />
      {!loading && items.length === 0 && !summary?.prediction && (
        <div className="mt-4"><EmptyNote text={t.emptyPeriod} /></div>
      )}
      {canEdit && !loading && items.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          {locale === "bn"
            ? "গোলাপি দিনে চাপুন বা নিচের এডিট দিয়ে তারিখ বদলান, তারপর সেভ করুন।"
            : "Tap a recorded (pink) day or Edit below to change dates, then save."}
        </p>
      )}
      <div className="mt-4 flex items-center justify-between">
        <button type="button" className="grid size-10 place-items-center rounded-full bg-secondary text-lg" onClick={() => cursor && setCursor(shiftMonth(cursor, -1))} aria-label="Previous month">‹</button>
        <p className="text-sm font-medium">{cursor ? monthLabel(cursor, locale) : ""}</p>
        <button type="button" className="grid size-10 place-items-center rounded-full bg-secondary text-lg" onClick={() => cursor && setCursor(shiftMonth(cursor, 1))} aria-label="Next month">›</button>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-[0.7rem] text-muted">
        {t.weekLetters.map((letter) => <span key={letter}>{letter}</span>)}
      </div>
      <div className="mt-2 grid grid-cols-7 justify-items-center gap-y-2">
        {cells.map((cell) => {
          const isRecorded = recorded.has(cell.key);
          const isEstimated = estimated.has(cell.key);
          const isToday = Boolean(today) && cell.key === today;
          const phaseDay = !isRecorded && !isEstimated ? phaseOn(cell.key, summary?.phase, today) : null;
          const chanceDay = chanceOn(cell.key, summary?.phase);
          const fill = isRecorded
            ? "bg-rose font-semibold text-plum"
            : isEstimated
              ? "bg-mint/80 text-ink"
              : phaseTone(phaseDay) || "bg-secondary/70";
          const mark = isToday
            ? "font-semibold outline outline-[2.5px] outline-plum outline-offset-2"
            : isEstimated
              ? "ring-1 ring-mint"
              : "";
          const interactive = canEdit && isRecorded;
          const className = `relative grid aspect-square w-full max-w-9 place-items-center rounded-full text-sm ${cell.inMonth ? "" : "opacity-35"} ${fill} ${mark} ${chanceDay ? "shadow-[inset_0_-3px_0_#E8A5CA]" : ""} ${interactive ? "cursor-pointer transition hover:brightness-95 active:scale-95" : ""}`;
          if (interactive) {
            return (
              <button
                key={cell.key}
                type="button"
                className={className}
                title={locale === "bn" ? "এডিট করুন" : "Edit period"}
                aria-label={`${cell.key}, ${locale === "bn" ? "এডিট" : "edit"}`}
                onClick={() => openDay(cell.key)}
              >
                {cell.label}
              </button>
            );
          }
          return (
            <span
              key={cell.key}
              className={className}
              title={isToday ? (locale === "bn" ? "আজ" : "Today") : isRecorded ? t.recorded : isEstimated ? t.estimated : undefined}
              aria-current={isToday ? "date" : undefined}
            >
              {cell.label}
            </span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-rose ring-1 ring-plum/20" />{t.recorded}</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full bg-mint" />{t.estimated}</span>
        <span className="inline-flex items-center gap-2"><i className="size-3 rounded-full outline outline-[2px] outline-plum outline-offset-1" />{locale === "bn" ? "আজ" : "Today"}</span>
      </div>
      {recent.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {recent.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-secondary/70 px-3 py-2.5 text-sm">
              <span className="min-w-0">{shortRange(item, locale, t.ongoing)} · {t[item.flow_level]}</span>
              {onEditCycle && (
                <button type="button" className="shrink-0 font-medium text-plum underline-offset-4 hover:underline" onClick={() => onEditCycle(item)}>
                  {t.edit}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
