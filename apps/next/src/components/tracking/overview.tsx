"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useCopy, useLocale } from "@/components/providers";
import { accountFetch, type AccountProfile } from "@/lib/api/account";
import { addDays, dhakaToday, eachDate, monthCells, periodDays, readOpenPeriod, rememberOpenPeriod, type CycleItem, type CycleSummary, type ReminderItem, type WellnessItem } from "@/lib/tracking";
import { moodText } from "./wellness";
import { EmptyNote, ExampleFrame, LoadingNote, Panel, SaveError, useTrackingCopy } from "./ui";

type Trends = { frequency: { category: string; count: number }[]; points: { recorded_date: string; severity: number }[] };

const barTones = ["bg-[#f3d7b0]", "bg-[#e9a0d4]", "bg-[#c4b5fd]", "bg-mint"];

function shortDate(iso: string, locale: "bn" | "en") {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" }).format(new Date(year, month - 1, day));
}

function monthTitle(cursor: string, locale: "bn" | "en") {
  const [year, month] = cursor.split("-").map(Number);
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
}

export function QuickActions() {
  const t = useTrackingCopy();
  const links = [
    ["/dashboard/period-tracker", t.logPeriod],
    ["/dashboard/symptoms", t.addSymptom],
    ["/dashboard/mental-wellness", t.checkIn],
    ["/dashboard/health-reports", t.viewReports],
    ["/dashboard/reminders", t.manageReminders],
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(([href, label], index) => (
        <Link key={href} href={href} className={`rounded-full px-4 py-2 text-sm ${index === 0 ? "bg-plum text-white" : "bg-ivory text-ink"}`}>{label}</Link>
      ))}
    </div>
  );
}

export function CycleSummaryCard({ summary }: { summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  return (
    <Panel title={t.navCycle}>
      {summary && summary.record_count > 0 ? (
        <div className="grid gap-1 text-sm">
          <p>{t.start}: {summary.last_period_start ?? "—"}</p>
          <p>{t.averageCycle}: {summary.average_cycle_length ?? t.notEnough}</p>
          <p>{summary.prediction ? `${summary.prediction.earliest} – ${summary.prediction.latest}` : t.notEnough}</p>
          <Link href="/dashboard/period-tracker" className="mt-2 text-plum">{t.logPeriod}</Link>
        </div>
      ) : (
        <>
          <EmptyNote text={t.empty} />
          <ExampleFrame text={t.example} />
        </>
      )}
    </Panel>
  );
}

export function SymptomSummaryCard({ trends }: { trends: Trends | null }) {
  const t = useTrackingCopy();
  const top = trends?.frequency[0];
  return (
    <Panel title={t.navSymptoms}>
      {trends && trends.points.length > 0 ? (
        <div className="text-sm">
          <p>{t.records}: {trends.points.length}</p>
          <p>{top ? `${t.categories[top.category as keyof typeof t.categories] ?? top.category}: ${top.count}` : t.empty}</p>
          <Link href="/dashboard/symptoms" className="mt-2 inline-block text-plum">{t.addSymptom}</Link>
        </div>
      ) : <EmptyNote text={t.empty} />}
    </Panel>
  );
}

export function WellnessOverview({ items }: { items: WellnessItem[] }) {
  const t = useTrackingCopy();
  const last = items[items.length - 1];
  return (
    <Panel title={t.navWellness}>
      {last ? (
        <div className="text-sm">
          <p>{last.recorded_date} · {moodText(t, last.mood)}</p>
          <p>{t.sleepHours}: {last.sleep_hours ?? "—"}</p>
          <p>{t.energy}: {last.energy_level} · {t.stress}: {last.stress_level}</p>
        </div>
      ) : <EmptyNote text={t.empty} />}
    </Panel>
  );
}

export function HealthTrendCards({ lengths, symptoms, wellness }: { lengths: number[]; symptoms: { recorded_date: string; severity: number }[]; wellness: WellnessItem[] }) {
  const t = useTrackingCopy();
  const cycleData = lengths.map((length, index) => ({ name: String(index + 1), length }));
  const sleep = wellness.filter((item) => item.sleep_hours != null);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t.averageCycle}>
        {cycleData.length === 0 ? <EmptyNote text={t.empty} /> : <AreaLengths data={cycleData} />}
      </Panel>
      <Panel title={t.severityTrend}>
        {symptoms.length === 0 ? <EmptyNote text={t.empty} /> : <p className="text-sm text-muted">{symptoms.length}</p>}
      </Panel>
      <Panel title={t.sleepTrend}>
        {sleep.length === 0 ? <EmptyNote text={t.empty} /> : <p className="text-sm text-muted">{sleep.length}</p>}
      </Panel>
    </div>
  );
}

function AreaLengths({ data }: { data: { name: string; length: number }[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="cycleFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c4b5fd" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#fbcfe8" stopOpacity={0.15} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#f1eaf6" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#5c516e" }} axisLine={false} tickLine={false} />
          <Tooltip />
          <Area type="monotone" dataKey="length" stroke="#7c3aed" fill="url(#cycleFill)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function CycleBoard({ items, summary }: { items: CycleItem[]; summary: CycleSummary | null }) {
  const t = useTrackingCopy();
  const { locale } = useLocale();
  const [cursor, setCursor] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [localPeriod, setLocalPeriod] = useState<{ start: string; end: string | null } | null>(null);
  useEffect(() => {
    const now = dhakaToday();
    setToday(now);
    setCursor(now.slice(0, 7));
  }, []);
  useEffect(() => {
    setLocalPeriod(readOpenPeriod());
  }, [items]);
  const cells = cursor ? monthCells(Number(cursor.slice(0, 4)), Number(cursor.slice(5, 7)) - 1) : [];
  const mirrored = localPeriod && !items.some((item) => item.period_start === localPeriod.start) ? localPeriod : null;
  const recorded = useMemo(() => {
    const days = new Set<string>();
    items.forEach((item) => periodDays(item.period_start, item.period_end, today).forEach((day) => days.add(day)));
    if (mirrored) periodDays(mirrored.start, mirrored.end, today).forEach((day) => days.add(day));
    return days;
  }, [items, mirrored, today]);
  const estimated = useMemo(() => {
    const days = new Set<string>();
    if (summary?.prediction) eachDate(summary.prediction.earliest, summary.prediction.latest).forEach((day) => days.add(day));
    return days;
  }, [summary]);

  return (
    <section className="flex h-full flex-col rounded-[1.6rem] bg-gradient-to-b from-soft-blue via-soft-lavender to-soft-pink p-5 text-ink">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">{locale === "bn" ? "আমার চক্র" : "My Cycle"}</h2>
        <Link href="/dashboard/period-tracker" className="text-sm text-plum">{t.logPeriod}</Link>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <button type="button" aria-label={t.month} className="grid size-8 place-items-center rounded-full bg-white/70" onClick={() => cursor && setCursor(shiftMonth(cursor, -1))}>‹</button>
        <p>{cursor ? monthTitle(cursor, locale) : t.loading}</p>
        <button type="button" aria-label={t.month} className="grid size-8 place-items-center rounded-full bg-white/70" onClick={() => cursor && setCursor(shiftMonth(cursor, 1))}>›</button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] text-ink/70">
        {t.weekLetters.map((letter) => <span key={letter}>{letter}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
        {cells.map((cell) => {
          const saved = recorded.has(cell.key);
          const guess = !saved && estimated.has(cell.key);
          return (
            <span
              key={cell.key}
              className={`grid h-7 place-items-center rounded-full ${saved ? "bg-white font-semibold text-plum" : guess ? "ring-1 ring-white/80" : ""} ${cell.inMonth ? "" : "opacity-40"}`}
              title={saved ? t.recorded : guess ? t.estimated : undefined}
            >
              {cell.label}
            </span>
          );
        })}
      </div>
      <ul className="mt-4 grid gap-2">
        {mirrored && (
          <li className="flex items-center justify-between rounded-2xl bg-white/55 px-3 py-2 text-sm">
            <span>{shortDate(mirrored.start, locale)}{mirrored.end ? ` – ${shortDate(mirrored.end, locale)}` : ` · ${t.ongoing}`}</span>
          </li>
        )}
        {items.slice(0, 4).map((item) => (
          <li key={item.id} className="flex items-center justify-between rounded-2xl bg-white/55 px-3 py-2 text-sm">
            <span>{shortDate(item.period_start, locale)}{item.period_end ? "" : ` · ${t.ongoing}`}</span>
            <span className="text-ink/80">{t[item.flow_level]}</span>
          </li>
        ))}
      </ul>
      {items.length === 0 && !mirrored && <div className="mt-4"><EmptyNote text={t.emptyPeriod} /></div>}
      {summary?.prediction && <p className="mt-3 text-xs leading-relaxed">{summary.prediction.label}</p>}
    </section>
  );
}

function SymptomBars({ trends }: { trends: Trends | null }) {
  const t = useTrackingCopy();
  const rows = trends?.frequency ?? [];
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return (
    <Panel title={t.frequency}>
      {total === 0 ? <EmptyNote text={t.empty} /> : (
        <ul className="grid gap-3">
          {rows.slice(0, 4).map((row, index) => {
            const share = Math.round((row.count / total) * 100);
            return (
              <li key={row.category}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span>{t.categories[row.category as keyof typeof t.categories] ?? row.category}</span>
                  <span>{share}%</span>
                </div>
                <div className="h-8 overflow-hidden rounded-xl bg-ivory">
                  <div className={`h-full rounded-xl ${barTones[index % barTones.length]}`} style={{ width: `${share}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">{t.symptomLede}</p>
    </Panel>
  );
}

function CheckInDots({ items }: { items: WellnessItem[] }) {
  const t = useTrackingCopy();
  const recent = items.slice(-12);
  const average = recent.length ? (recent.reduce((sum, item) => sum + item.energy_level, 0) / recent.length).toFixed(1) : null;
  return (
    <Panel title={t.week}>
      {recent.length === 0 ? <EmptyNote text={t.empty} /> : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-1 items-end gap-3 overflow-x-auto">
            {recent.map((item) => (
              <div key={item.id} className="grid justify-items-center gap-2 text-[11px] text-muted">
                <span className="rounded-full bg-[#e9a0d4]" style={{ width: 12 + item.energy_level * 8, height: 12 + item.energy_level * 8 }} title={`${t.energy} ${item.energy_level}`} />
                <span>{item.recorded_date.slice(5)}</span>
              </div>
            ))}
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">{t.energy}</p>
            <p className="text-5xl tracking-tight text-plum">{average}</p>
            <p className="text-xs text-muted">/ 5</p>
          </div>
        </div>
      )}
    </Panel>
  );
}

type RangeKey = "week" | "month" | "year";
type SymptomPoint = { recorded_date: string; category?: string; severity: number };

function daysBetween(start: string, end: string) {
  let count = 0;
  let cursor = start;
  while (cursor < end && count < 400) {
    cursor = addDays(cursor, 1);
    count += 1;
  }
  return count;
}

function rangeStart(today: string, range: RangeKey) {
  if (range === "week") return addDays(today, -6);
  if (range === "month") return addDays(today, -29);
  return addDays(today, -364);
}

export function TrackingInsights() {
  return <DashboardHome view="insights" />;
}

export function DashboardHome({ view = "home" }: { view?: "home" | "insights" } = {}) {
  const t = useTrackingCopy();
  const copy = useCopy();
  const { locale } = useLocale();
  const [name, setName] = useState("");
  const [summary, setSummary] = useState<CycleSummary | null>(null);
  const [trends, setTrends] = useState<Trends | null>(null);
  const [wellness, setWellness] = useState<WellnessItem[]>([]);
  const [cycles, setCycles] = useState<CycleItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState<RangeKey>("month");
  const [today, setToday] = useState("");
  const [hello, setHello] = useState<string>(copy.welcome);
  useEffect(() => {
    const hour = new Date().getHours();
    setHello(hour < 5 || hour >= 17 ? copy.goodEvening : hour < 12 ? copy.goodMorning : copy.goodAfternoon);
    setToday(dhakaToday());
  }, [copy.goodAfternoon, copy.goodEvening, copy.goodMorning]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      accountFetch<AccountProfile>("/users/me"),
      accountFetch<CycleSummary>("/cycles/summary"),
      accountFetch<Trends>("/symptoms/trends"),
      accountFetch<{ points: WellnessItem[] }>("/wellness/summary"),
      accountFetch<{ items: CycleItem[] }>("/cycles?limit=50"),
      accountFetch<{ items: ReminderItem[] }>("/reminders"),
    ]).then((results) => {
      if (!active) return;
      const [profile, cycle, symptom, checkins, periods, notes] = results;
      if (profile.status === "fulfilled") setName(profile.value.display_name);
      if (cycle.status === "fulfilled") setSummary(cycle.value);
      if (symptom.status === "fulfilled") setTrends(symptom.value);
      if (checkins.status === "fulfilled") setWellness(checkins.value.points);
      if (periods.status === "fulfilled") {
        setCycles(periods.value.items);
        const open = periods.value.items.find((item) => !item.period_end);
        rememberOpenPeriod(open ? { start: open.period_start, end: null } : null);
      }
      if (notes.status === "fulfilled") setReminders(notes.value.items);
      const failed = [cycle, symptom, checkins].find((item) => item.status === "rejected");
      if (failed && failed.status === "rejected") {
        const message = failed.reason instanceof Error ? failed.reason.message : "";
        setError(message && message !== "The request could not be completed." ? message : "Your saved records could not be loaded. The account database did not respond.");
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const inRange = (iso: string) => !today || (iso >= rangeStart(today, range) && iso <= today);
  const rangedCycles = cycles.filter((item) => inRange(item.period_start));
  const rangedWellness = wellness.filter((item) => inRange(item.recorded_date));
  const symptomPoints = ((trends?.points ?? []) as SymptomPoint[]).filter((item) => inRange(item.recorded_date));
  const starts = [...rangedCycles].map((item) => item.period_start).sort();
  const lengths: number[] = [];
  for (let index = 1; index < starts.length; index += 1) lengths.push(daysBetween(starts[index - 1], starts[index]));
  const average = lengths.length ? Math.round((lengths.reduce((sum, value) => sum + value, 0) / lengths.length) * 10) / 10 : null;
  const variation = lengths.length ? Math.max(...lengths) - Math.min(...lengths) : null;
  const sleep = rangedWellness.filter((item) => item.sleep_hours != null);
  const counts = new Map<string, number>();
  symptomPoints.forEach((item) => {
    if (!item.category) return;
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  });
  const distribution = [...counts.entries()].map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count);
  const activity = [
    ...rangedCycles.map((item) => ({ id: item.id, date: item.period_start, label: `${t.navCycle} · ${t[item.flow_level]}` })),
    ...symptomPoints.map((item, index) => ({ id: `${item.recorded_date}-${index}`, date: item.recorded_date, label: item.category ? (t.categories[item.category as keyof typeof t.categories] ?? item.category) : t.navSymptoms })),
    ...rangedWellness.map((item) => ({ id: item.id, date: item.recorded_date, label: `${t.navWellness} · ${moodText(t, item.mood)}` })),
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const ranges: { key: RangeKey; label: string }[] = [
    { key: "week", label: locale === "bn" ? "সপ্তাহ" : "Week" },
    { key: "month", label: locale === "bn" ? "মাস" : "Month" },
    { key: "year", label: locale === "bn" ? "বছর" : "Year" },
  ];
  const todayNotes = reminders.filter((item) => item.enabled && item.on_todays_list);

  const todayCheck = wellness.find((item) => item.recorded_date === today);
  const recent = activity.slice(0, 3);

  if (view === "home") {
    return (
      <div className="mx-auto grid max-w-3xl gap-5">
        <header>
          <h1 className="text-[1.75rem] tracking-tight md:text-[2rem]">{hello}{name ? `, ${name}` : ""}</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{locale === "bn" ? "আজ একটি কাজই যথেষ্ট: আপনার চক্র দেখুন বা লিখুন।" : "One clear step for today: check or log your cycle."}</p>
          <p className="mt-3 text-sm">
            <Link href="/dashboard/privacy" className="font-medium text-plum underline decoration-plum/40 underline-offset-4">{t.privacyLine}</Link>
          </p>
        </header>
        {loading && <LoadingNote text={t.loading} />}
        <SaveError message={error} />
        <CycleBoard items={cycles} summary={summary} />
        <section className="rounded-[1.4rem] bg-card p-5 shadow-[0_18px_40px_-32px_rgba(36,27,53,0.35)] ring-1 ring-line">
          <h2 className="text-base font-medium">{t.checkIn}</h2>
          {todayCheck ? (
            <p className="mt-3 text-sm leading-relaxed">{moodText(t, todayCheck.mood)} · {t.sleepHours} {todayCheck.sleep_hours ?? "—"}</p>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-muted">{t.emptyCheckIn}</p>
          )}
          <Link href="/dashboard/mental-wellness" className="mt-4 inline-flex h-11 items-center rounded-full bg-plum px-5 text-sm text-white">{t.checkIn}</Link>
        </section>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/dashboard/ai-assistant" className="flex min-h-11 items-center rounded-[1.4rem] bg-soft-pink/35 px-4 py-4 text-sm font-medium ring-1 ring-white/80">{t.navAssistant}</Link>
          <Link href="/dashboard/doctors" className="flex min-h-11 items-center rounded-[1.4rem] bg-soft-blue/50 px-4 py-4 text-sm font-medium ring-1 ring-white/80">{t.findCare}</Link>
        </div>
        <section className="rounded-[1.4rem] bg-card p-5 ring-1 ring-line">
          <h2 className="text-base font-medium">{t.history}</h2>
          {recent.length === 0 && todayNotes.length === 0 ? <div className="mt-4"><EmptyNote text={t.empty} /></div> : (
            <ul className="mt-4 grid gap-2 text-sm">
              {todayNotes.slice(0, 2).map((item) => <li key={item.id} className="rounded-2xl bg-ivory px-3 py-3">{item.title}</li>)}
              {recent.map((item) => <li key={item.id} className="flex justify-between gap-3 rounded-2xl bg-ivory px-3 py-3"><span>{item.label}</span><span className="text-muted">{shortDate(item.date, locale)}</span></li>)}
            </ul>
          )}
          <Link href="/dashboard/health-reports" className="mt-4 inline-flex h-11 items-center text-sm font-medium text-plum">{t.seeCharts}</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl tracking-tight">{t.seeCharts}</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">{t.statsNote}</p>
        </div>
        <div className="flex rounded-full bg-ivory p-1" role="group" aria-label={locale === "bn" ? "সময়" : "Time range"}>
          {ranges.map((item) => (
            <button key={item.key} type="button" aria-pressed={range === item.key} className={`h-9 rounded-full px-4 text-sm ${range === item.key ? "bg-plum text-white" : "text-muted"}`} onClick={() => setRange(item.key)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {loading && <LoadingNote text={t.loading} />}
      <SaveError message={error} />
      <div className="grid items-start gap-4 xl:grid-cols-12">
        <div className="xl:col-span-4"><CycleBoard items={cycles} summary={summary} /></div>
        <div className="xl:col-span-5">
          <Panel title={t.sleepTrend}>
            {sleep.length === 0 ? <EmptyNote text={t.empty} /> : <AreaLengths data={sleep.map((item) => ({ name: item.recorded_date.slice(5), length: item.sleep_hours ?? 0 }))} />}
            <p className="mt-3 text-xs text-muted">{t.wellnessLede}</p>
          </Panel>
        </div>
        <div className="xl:col-span-3">
          <Panel title={t.navWellness}>
            <dl className="grid gap-3 text-sm">
              <div><dt className="text-xs text-muted">{t.cycleDay}</dt><dd className="text-2xl text-plum">{summary?.current_cycle_day ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t.estimated}</dt><dd>{summary?.prediction ? `${summary.prediction.earliest} – ${summary.prediction.latest}` : t.notEnough}</dd></div>
            </dl>
            {summary?.prediction && <p className="mt-3 text-xs leading-relaxed text-muted">{summary.prediction.label}</p>}
            {summary?.disclaimer && <p className="mt-2 text-xs leading-relaxed text-muted">{summary.disclaimer}</p>}
          </Panel>
        </div>
        <div className="xl:col-span-6">
          <Panel title={t.history}>
            {lengths.length === 0 ? <EmptyNote text={t.notEnough} /> : <AreaLengths data={lengths.map((length, index) => ({ name: String(index + 1), length }))} />}
            <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div><dt className="text-xs text-muted">{t.averageCycle}</dt><dd className="text-xl text-plum">{average ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t.records}</dt><dd className="text-xl text-plum">{today ? rangedCycles.length : "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t.variation}</dt><dd className="text-xl text-plum">{variation ?? "—"}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted">{t.statsNote}</p>
          </Panel>
        </div>
        <div className="xl:col-span-3"><SymptomBars trends={{ frequency: distribution, points: symptomPoints }} /></div>
        <div className="xl:col-span-3"><CheckInDots items={rangedWellness} /></div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {([
          ["/dashboard/period-tracker", t.logPeriod, false],
          ["/dashboard/symptoms", t.addSymptom, false],
          ["/dashboard/mental-wellness", t.checkIn, false],
          ["/dashboard/ai-assistant", locale === "bn" ? "জিজ্ঞাসা" : "Ask AI", false],
          ["/dashboard/doctors", locale === "bn" ? "সেবা খুঁজুন" : "Find care", false],
        ] as const).map(([href, label, soon]) => (
          <Link key={href} href={href} className="rounded-[1.4rem] bg-card px-4 py-4 text-sm shadow-[0_18px_40px_-32px_rgba(139,49,153,0.45)] ring-1 ring-white/80 hover:bg-ivory">
            <span className="block font-medium">{label}</span>
            {soon && <span className="mt-1 block text-xs text-muted">{locale === "bn" ? "শীঘ্রই আসছে" : "Coming soon"}</span>}
          </Link>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={locale === "bn" ? "লাইব্রেরি" : "Library"}>
          <p className="text-sm text-muted">{locale === "bn" ? "প্রকাশিত লেখাগুলো রিভিউর পরে এখানে আসে।" : "Published articles appear after review."}</p>
          <Link href="/health-library" className="mt-3 inline-flex h-10 items-center rounded-full bg-plum px-4 text-sm text-white">{locale === "bn" ? "লাইব্রেরি খুলুন" : "Open the library"}</Link>
        </Panel>
        <Panel title={locale === "bn" ? "সাম্প্রতিক কাজ" : "Recent activity"}>
          {activity.length === 0 && todayNotes.length === 0 ? <EmptyNote text={t.empty} /> : (
            <ul className="grid gap-2 text-sm">
              {todayNotes.map((item) => <li key={item.id} className="rounded-2xl bg-ivory px-3 py-2">{item.title}</li>)}
              {activity.map((item) => <li key={item.id} className="flex justify-between gap-3 rounded-2xl bg-ivory px-3 py-2"><span>{item.label}</span><span className="text-muted">{item.date}</span></li>)}
            </ul>
          )}
        </Panel>
      </div>
      <p className="text-xs text-muted">{locale === "bn" ? "সপ্তাহ, মাস, এবং বছর শুধু চার্ট ও তালিকা বদলায়। শুধু এই অ্যাকাউন্টের তথ্য দেখানো হয়।" : "Week, month, and year change the charts and lists. Only records saved on this account are shown."}</p>
    </div>
  );
}

function shiftMonth(cursor: string, delta: number) {
  const [year, month] = cursor.split("-").map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}
