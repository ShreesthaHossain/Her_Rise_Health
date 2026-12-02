"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useCopy, useLocale } from "@/components/providers";
import { accountFetch, type AccountProfile } from "@/lib/api/account";
import { publicEducation, type ProviderCard } from "@/lib/education";
import { noteThumb } from "@/lib/note-thumbs";
import { addDays, chanceOn, dhakaToday, eachDate, monthCells, periodDays, phaseOn, phaseTone, readOpenPeriod, rememberOpenPeriod, type CycleItem, type CycleSummary, type ReminderItem, type WellnessItem } from "@/lib/tracking";
import { CyclePhaseCard, HomeCycleCalendar } from "./period";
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
  const { locale } = useLocale();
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
      <Link href={`/health-library/${locale === "bn" ? "bn-stress" : "en-stress"}`} className="rounded-full bg-ivory px-4 py-2 text-sm text-ink">
        {locale === "bn" ? "চাপ ও ঘুম পড়ুন" : "Read about stress and sleep"}
      </Link>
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
    <div className="h-52 min-w-0 w-full">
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
    <section className="flex h-full flex-col rounded-2xl border border-line bg-secondary/60 p-5 text-ink">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">{locale === "bn" ? "আমার চক্র" : "My Cycle"}</h2>
        <Link href="/dashboard/period-tracker" className="text-sm text-plum">{t.logPeriod}</Link>
      </div>
      <div className="mt-4"><CyclePhaseCard summary={summary} /></div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <button type="button" aria-label={t.month} className="grid size-8 place-items-center rounded-full bg-white/70" onClick={() => cursor && setCursor(shiftMonth(cursor, -1))}>‹</button>
        <p>{cursor ? monthTitle(cursor, locale) : t.loading}</p>
        <button type="button" aria-label={t.month} className="grid size-8 place-items-center rounded-full bg-white/70" onClick={() => cursor && setCursor(shiftMonth(cursor, 1))}>›</button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[clamp(0.55rem,2.4vw,0.7rem)] leading-none text-ink/70">
        {t.weekLetters.map((letter) => <span key={letter} className="min-w-0">{letter}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
        {cells.map((cell) => {
          const saved = recorded.has(cell.key);
          const guess = !saved && estimated.has(cell.key);
          const phaseDay = !saved && !guess ? phaseOn(cell.key, summary?.phase, today) : null;
          const chanceDay = chanceOn(cell.key, summary?.phase);
          return (
            <span
              key={cell.key}
              className={`grid h-7 place-items-center rounded-full ${saved ? "bg-white font-semibold text-plum" : guess ? "ring-1 ring-white/80" : phaseTone(phaseDay)} ${chanceDay ? "shadow-[inset_0_-3px_0_#E8A5CA]" : ""} ${cell.inMonth ? "" : "opacity-40"}`}
              title={saved ? t.recorded : guess ? t.estimated : chanceDay === "highest" ? t.chanceHighest : chanceDay === "higher" ? t.chanceHigher : phaseDay && phaseDay !== "menstrual" ? phaseDay : undefined}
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
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl bg-white/55 px-3 py-2 text-sm">
            <span className="min-w-0">{shortDate(item.period_start, locale)}{item.period_end ? "" : ` · ${t.ongoing}`}</span>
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
          <div className="flex min-w-0 flex-1 items-end gap-3 overflow-x-auto">
            {recent.map((item) => (
              <div key={item.id} className="grid justify-items-center gap-2 text-[11px] text-muted">
                <span className="rounded-full bg-[#e9a0d4]" style={{ width: 12 + item.energy_level * 8, height: 12 + item.energy_level * 8 }} title={`${t.energy} ${item.energy_level}`} />
                <span>{item.recorded_date.slice(5)}</span>
              </div>
            ))}
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">{t.energy}</p>
            <p className="text-4xl tracking-tight text-plum sm:text-5xl">{average}</p>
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
  const [reloadKey, setReloadKey] = useState(0);
  const [helpline, setHelpline] = useState<ProviderCard | null>(null);
  const [range, setRange] = useState<RangeKey>("month");
  const [today, setToday] = useState("");
  const [hello, setHello] = useState<string>(copy.welcome);
  useEffect(() => {
    const hour = new Date().getHours();
    setHello(hour < 5 || hour >= 17 ? copy.goodEvening : hour < 12 ? copy.goodMorning : copy.goodAfternoon);
    setToday(dhakaToday());
  }, [copy.goodAfternoon, copy.goodEvening, copy.goodMorning]);

  useEffect(() => {
    const refresh = () => {
      accountFetch<{ items: ReminderItem[] }>("/reminders").then((page) => setReminders(page.items)).catch(() => undefined);
    };
    window.addEventListener("herrise-notes", refresh);
    return () => window.removeEventListener("herrise-notes", refresh);
  }, []);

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
  }, [reloadKey]);

  useEffect(() => {
    let active = true;
    publicEducation<{ items: ProviderCard[] }>("/providers").then((page) => {
      if (active) setHelpline(page?.items?.[0] ?? null);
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
  const dayReminders = reminders
    .filter((item) => item.enabled && item.schedule_config.frequency === "once" && item.schedule_config.date)
    .sort((a, b) => String(a.schedule_config.date).localeCompare(String(b.schedule_config.date)));

  const todayCheck = wellness.find((item) => item.recorded_date === today);

  const phone = helpline?.phone?.replace(/[^\d+]/g, "") ?? "";
  const emptyAccount = !loading && !error && cycles.length === 0 && wellness.length === 0 && symptomPoints.length === 0;
  const dateLabel = today
    ? new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { dateStyle: "full", timeZone: "Asia/Dhaka" }).format(new Date(`${today}T12:00:00+06:00`))
    : "";

  const phase = summary?.phase;
  const nextDate = phase?.next_period_date ?? null;
  const ovulationDate = phase?.ovulation_date ?? null;
  const daysLeft = today && nextDate ? daysBetween(today, nextDate) : null;
  const ovulationLeft = today && ovulationDate ? daysBetween(today, ovulationDate) : null;
  const cycleDay = summary?.current_cycle_day ?? null;
  const chanceId = phase?.chance?.id ?? "unplaced";
  const chanceLine = chanceId === "highest"
    ? (locale === "bn" ? "লেখা তারিখ অনুযায়ী সম্ভাবনা সবচেয়ে বেশি" : "Highest chance from your logged dates")
    : chanceId === "higher"
      ? (locale === "bn" ? "লেখা তারিখ অনুযায়ী সম্ভাবনা একটু বেশি" : "A higher chance from your logged dates")
      : chanceId === "lower"
        ? (locale === "bn" ? "লেখা তারিখ অনুযায়ী সম্ভাবনা কম" : "Lower chance from your logged dates")
        : (locale === "bn" ? "সম্ভাবনা এখনো বসানো হয়নি" : "Chance not placed from your dates yet");
  const heroKicker = daysLeft != null
    ? (locale === "bn" ? "আনুমানিক পরের মাসিক" : "Estimated next period")
    : cycleDay
      ? (locale === "bn" ? "চক্রের দিন" : "Cycle day")
      : (locale === "bn" ? "আজ" : "Today");
  const heroValue = daysLeft != null && daysLeft > 0
    ? (locale === "bn" ? `${daysLeft} দিন বাকি` : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`)
    : daysLeft === 0
      ? (locale === "bn" ? "আজকের কাছাকাছি" : "Around today")
      : cycleDay
        ? String(cycleDay)
        : (locale === "bn" ? "শুরু করুন" : "Start here");
  const readingNotes = [
    { slug: "stress", image: noteThumb("en-stress"), en: "Feels sleepy? Can't concentrate?", bn: "ঘুম ঘুম লাগছে? মন বসছে না?" },
    { slug: "pms", image: noteThumb("en-pms"), en: "PMS mood swing: is this common?", bn: "পিএমএসের মেজাজ বদল: এটা কি সাধারণ?" },
    { slug: "cramps", image: noteThumb("en-cramps"), en: "Why do period cramps happen?", bn: "মাসিকের পেটব্যথা হয় কেন?" },
    { slug: "nutrition", image: noteThumb("en-nutrition"), en: "Simple meals for ordinary days", bn: "সাধারণ দিনের সহজ খাবার" },
    { slug: "meals", image: noteThumb("en-meals"), en: "Three easy plates", bn: "তিনটা সহজ প্লেট" },
    { slug: "comfort", image: noteThumb("en-comfort"), en: "Warmth, rest, and water", bn: "গরম সেক, বিশ্রাম, আর পানি" },
    { slug: "walk", image: noteThumb("en-walk"), en: "A short walk most days", bn: "বেশিরভাগ দিন একটু হাঁটা" },
    { slug: "sleep", image: noteThumb("en-sleep"), en: "A quieter evening", bn: "একটু শান্ত সন্ধ্যা" },
    { slug: "cycle", image: noteThumb("en-cycle"), en: "Tracking a menstrual cycle", bn: "মাসিক চক্র নোট রাখা" },
    { slug: "irregular", image: noteThumb("en-irregular"), en: "Irregular periods", bn: "অনিয়মিত মাসিক" },
    { slug: "ovulation", image: noteThumb("en-ovulation"), en: "Ovulation and the fertile window", bn: "ডিম্বস্ফোটন" },
    { slug: "hygiene", image: noteThumb("en-hygiene"), en: "Menstrual products and hygiene", bn: "মাসিকের সামগ্রী ও পরিচ্ছন্নতা" },
  ];

  if (view === "home") {
    return (
      <div className="mx-auto grid w-full max-w-6xl gap-4">
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(18rem,28rem)_minmax(0,1fr)]">
          <section className="mx-auto w-full max-w-md self-start rounded-[1.6rem] bg-surface p-4 text-ink ring-1 ring-line sm:p-5">
            <HomeCycleCalendar />
          </section>
          <div className="flex h-full flex-col gap-3 self-stretch">
            <ul className="grid h-full flex-1 auto-rows-fr content-stretch grid-cols-1 gap-3 sm:grid-cols-2" aria-label={locale === "bn" ? "লাইব্রেরি নোট" : "Library notes"}>
              {readingNotes.map((note) => {
                const title = locale === "bn" ? note.bn : note.en;
                return (
                  <li key={note.slug} className="h-full">
                    <Link href={`/health-library/${locale === "bn" ? "bn" : "en"}-${note.slug}`} className="flex h-full min-h-20 items-center gap-3 rounded-[1.25rem] bg-surface p-2.5 pr-3 text-ink ring-1 ring-line">
                      <img src={note.image} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                      <span className="line-clamp-2 text-sm font-medium leading-snug">{title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/dashboard/health-library" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-plum px-5 text-sm text-white">
              {locale === "bn" ? "আরও দেখুন" : "See more"}
            </Link>
          </div>
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="rounded-[1.6rem] bg-panel px-5 py-6 text-panel-foreground sm:px-7">
          <p className="text-sm text-panel-foreground/80">{chanceLine}</p>
          <p className="mt-1 text-xs text-panel-foreground/70">{hello}{name ? `, ${name}` : ""}{dateLabel ? ` · ${dateLabel}` : ""}</p>
          <p className="mt-6 text-sm text-panel-foreground/80">{heroKicker}</p>
          <h1 className="mt-1 text-[clamp(1.8rem,4vw,2.5rem)] leading-none tracking-tight">{heroValue}</h1>
          {ovulationLeft != null && ovulationLeft >= 0 && (
            <p className="mt-3 text-sm text-panel-foreground/80">
              {locale === "bn" ? `আনুমানিক ডিম্বস্ফুটন: ${ovulationLeft} দিন বাকি` : `Estimated ovulation: ${ovulationLeft} ${ovulationLeft === 1 ? "day" : "days"} left`}
            </p>
          )}
          {daysLeft == null && (
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-panel-foreground/75">{cycleDay ? (locale === "bn" ? "পরের মাসিকের আনুমানিক তারিখের জন্য আরও কয়েকটি চক্র লাগবে।" : "A next-period estimate needs a few more logged cycles.") : t.emptyPeriod}</p>
          )}
          <Link href="/dashboard/period-tracker" className="mt-6 inline-flex h-11 items-center rounded-full bg-rose px-6 text-sm font-medium text-paper-ink">{t.logPeriod}</Link>
          {loading && <p className="mt-4 text-sm text-primary-foreground/80">{t.loading}</p>}
          {error && (
            <div className="mt-4 grid gap-3">
              <p className="text-sm">{error}</p>
              <button type="button" className="h-11 w-fit rounded-full bg-panel-foreground/15 px-4 text-sm" onClick={() => { setLoading(true); setError(""); setReloadKey((value) => value + 1); }}>
                {locale === "bn" ? "আবার চেষ্টা" : "Retry"}
              </button>
            </div>
          )}
        </section>
        <div className="grid content-start gap-3">
          <Link href="/dashboard/period-tracker" className="grid min-h-36 content-between rounded-[1.6rem] bg-surface p-4 text-ink ring-1 ring-line">
            <span className="text-xs font-medium tracking-wide text-muted">{locale === "bn" ? "চক্রের দিন" : "Cycle day"}</span>
            <span className="grid size-16 place-items-center justify-self-center rounded-full bg-ivory text-3xl font-medium text-plum ring-4 ring-rose">{cycleDay ?? "—"}</span>
          </Link>
          <section className="rounded-[1.6rem] bg-secondary p-4 text-ink sm:p-5">
            <h2 className="text-lg font-medium">{locale === "bn" ? "আজ কেমন লাগছে?" : "How are you feeling today?"}</h2>
            <p className="mt-1 max-w-md text-sm text-muted">{todayCheck ? `${moodText(t, todayCheck.mood)} · ${t.sleepHours} ${todayCheck.sleep_hours ?? "—"}` : t.emptyCheckIn}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/dashboard/symptoms" className="inline-flex h-11 items-center rounded-full bg-plum px-4 text-sm text-primary-foreground">{t.addSymptom}</Link>
              <Link href="/dashboard/mental-wellness" className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm">{t.checkIn}</Link>
            </div>
          </section>
          {emptyAccount && (
            <p className="text-sm text-muted">{locale === "bn" ? "আপনার যাত্রা এখান থেকে শুরু।" : "Your journey starts here."}</p>
          )}
          <p className="text-xs leading-relaxed text-muted">
            {helpline && phone ? <a href={`tel:${phone}`} className="text-plum underline">{helpline.name} · {helpline.phone}</a> : <Link href="/dashboard/doctors" className="text-plum underline">{t.findCare}</Link>}
            {" · "}
            <Link href="/dashboard/privacy" className="text-plum underline">{t.privacyLine}</Link>
          </p>
        </div>
        </div>
        <section className="grid gap-3">
          <h2 className="text-base font-medium">{locale === "bn" ? "দিনের নোট" : "Day reminders"}</h2>
          {dayReminders.length === 0 ? (
            <p className="rounded-[1.25rem] bg-surface px-4 py-3 text-sm text-muted ring-1 ring-line">
              {locale === "bn" ? "ক্যালেন্ডারে Note বেছে একটি দিনে নোট রাখুন। সেটি এখানে দেখা যাবে।" : "Choose Note on the calendar and leave a reminder on any day. It shows up here."}
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {dayReminders.map((item) => (
                <li key={item.id} className="flex min-h-16 items-center gap-3 rounded-[1.25rem] bg-surface px-4 py-3 text-sm ring-1 ring-line">
                  <span className="w-24 shrink-0 text-xs text-muted">{item.schedule_config.date}</span>
                  <span className="min-w-0 leading-snug">{item.title}</span>
                </li>
              ))}
            </ul>
          )}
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
            <button key={item.key} type="button" aria-pressed={range === item.key} className={`h-9 rounded-full px-3 text-xs sm:px-4 sm:text-sm ${range === item.key ? "bg-plum text-white" : "text-muted"}`} onClick={() => setRange(item.key)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {loading && <LoadingNote text={t.loading} />}
      <SaveError message={error} />
      <div className="grid min-w-0 items-start gap-4 md:grid-cols-2 2xl:grid-cols-12">
        <div className="min-w-0 md:col-span-2 2xl:col-span-4"><CycleBoard items={cycles} summary={summary} /></div>
        <div className="min-w-0 2xl:col-span-5">
          <Panel title={t.sleepTrend}>
            {sleep.length === 0 ? <EmptyNote text={t.empty} /> : <AreaLengths data={sleep.map((item) => ({ name: item.recorded_date.slice(5), length: item.sleep_hours ?? 0 }))} />}
            <p className="mt-3 text-xs text-muted">{t.wellnessLede}</p>
          </Panel>
        </div>
        <div className="min-w-0 2xl:col-span-3">
          <Panel title={t.navWellness}>
            <dl className="grid gap-3 text-sm">
              <div><dt className="text-xs text-muted">{t.cycleDay}</dt><dd className="text-2xl text-plum">{summary?.current_cycle_day ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t.estimated}</dt><dd>{summary?.prediction ? `${summary.prediction.earliest} – ${summary.prediction.latest}` : t.notEnough}</dd></div>
            </dl>
            {summary?.prediction && <p className="mt-3 text-xs leading-relaxed text-muted">{summary.prediction.label}</p>}
            {summary?.disclaimer && <p className="mt-2 text-xs leading-relaxed text-muted">{summary.disclaimer}</p>}
          </Panel>
        </div>
        <div className="min-w-0 md:col-span-2 2xl:col-span-6">
          <Panel title={t.history}>
            {lengths.length === 0 ? <EmptyNote text={t.notEnough} /> : <AreaLengths data={lengths.map((length, index) => ({ name: String(index + 1), length }))} />}
            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm min-[420px]:grid-cols-3">
              <div><dt className="text-xs text-muted">{t.averageCycle}</dt><dd className="text-xl text-plum">{average ?? "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t.records}</dt><dd className="text-xl text-plum">{today ? rangedCycles.length : "—"}</dd></div>
              <div><dt className="text-xs text-muted">{t.variation}</dt><dd className="text-xl text-plum">{variation ?? "—"}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted">{t.statsNote}</p>
          </Panel>
        </div>
        <div className="min-w-0 2xl:col-span-3"><SymptomBars trends={{ frequency: distribution, points: symptomPoints }} /></div>
        <div className="min-w-0 2xl:col-span-3"><CheckInDots items={rangedWellness} /></div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {([
          ["/dashboard/period-tracker", t.logPeriod, false],
          ["/dashboard/symptoms", t.addSymptom, false],
          ["/dashboard/mental-wellness", t.checkIn, false],
          ["/dashboard/ai-assistant", locale === "bn" ? "জিজ্ঞাসা" : "Ask AI", false],
          ["/dashboard/doctors", locale === "bn" ? "সেবা খুঁজুন" : "Find care", false],
        ] as const).map(([href, label, soon]) => (
          <Link key={href} href={href} className="rounded-[1.4rem] bg-surface px-4 py-4 text-sm ring-1 ring-line hover:bg-ivory">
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
