"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MiniDoodle } from "@/components/brand";
import { useCopy, useLocale } from "@/components/providers";
import { accountFetch, type AccountProfile } from "@/lib/api/account";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { noteThumb } from "@/lib/note-thumbs";
import { addDays, dhakaToday, rememberOpenPeriod, type CycleItem, type CycleSummary, type ReminderItem, type WellnessItem } from "@/lib/tracking";
import { CyclePreviewCalendar } from "./cycle-preview";
import { LogPeriodSheet } from "./log-period-sheet";
import { CyclePhaseNow, DoctorHint } from "./period";
import { moodText, MoodSelector, StressSlider, EnergySlider } from "./wellness";
import { EmptyNote, SaveError, fieldClass, useTrackingCopy } from "./ui";

type Trends = { frequency: { category: string; count: number }[]; points: { recorded_date: string; severity: number; category?: string }[] };

function daysBetween(start: string, end: string) {
  let count = 0;
  let cursor = start;
  while (cursor < end && count < 400) {
    cursor = addDays(cursor, 1);
    count += 1;
  }
  return count;
}

export function TodayDashboard() {
  const t = useTrackingCopy();
  const copy = useCopy();
  const { locale } = useLocale();
  const [name, setName] = useState("");
  const [summary, setSummary] = useState<CycleSummary | null>(null);
  const [trends, setTrends] = useState<Trends | null>(null);
  const [wellness, setWellness] = useState<WellnessItem[]>([]);
  const [cycles, setCycles] = useState<CycleItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [articles, setArticles] = useState<ArticleCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [today, setToday] = useState("");
  const [hello, setHello] = useState<string>(copy.welcome);
  const [logOpen, setLogOpen] = useState(false);
  const [editingCycle, setEditingCycle] = useState<CycleItem | null>(null);
  const [checkMood, setCheckMood] = useState("neutral");
  const [checkSleep, setCheckSleep] = useState("");
  const [checkStress, setCheckStress] = useState(2);
  const [checkEnergy, setCheckEnergy] = useState(3);
  const [checkError, setCheckError] = useState("");
  const [checkSaving, setCheckSaving] = useState(false);
  const [checkSaved, setCheckSaved] = useState(false);

  useEffect(() => {
    const hour = new Date().getHours();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read after mount so the first paint matches the server HTML
    setHello(hour < 5 || hour >= 17 ? copy.goodEvening : hour < 12 ? copy.goodMorning : copy.goodAfternoon);
    setToday(dhakaToday());
  }, [copy.goodAfternoon, copy.goodEvening, copy.goodMorning]);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts a load when its inputs change
    setLoading(true);
    Promise.allSettled([
      accountFetch<AccountProfile>("/users/me"),
      accountFetch<CycleSummary>("/cycles/summary"),
      accountFetch<Trends>("/symptoms/trends"),
      accountFetch<{ points: WellnessItem[] }>("/wellness/summary"),
      accountFetch<{ items: CycleItem[] }>("/cycles?limit=50"),
      accountFetch<{ items: ReminderItem[] }>("/reminders"),
      publicEducation<{ items: ArticleCard[] }>(`/education/articles?language=${locale}&limit=4`),
    ]).then((results) => {
      if (!active) return;
      const [profile, cycle, symptom, checkins, periods, notes, notesPage] = results;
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
      if (notesPage.status === "fulfilled" && notesPage.value?.items) setArticles(notesPage.value.items);
      const failed = [cycle, symptom, checkins].find((item) => item.status === "rejected");
      if (failed && failed.status === "rejected") {
        const message = failed.reason instanceof Error ? failed.reason.message : "";
        if (message.includes("offline") || message.includes("could not be reached")) {
          setError(
            locale === "bn"
              ? "API-তে পৌঁছানো যায়নি। সংযোগ বা লোকাল সার্ভার চালু আছে কিনা দেখুন।"
              : message,
          );
        } else {
          setError(
            message && message !== "The request could not be completed."
              ? message
              : locale === "bn"
                ? "আপনার সংরক্ষিত রেকর্ড লোড করা যায়নি।"
                : "Your saved records could not be loaded.",
          );
        }
      } else setError("");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [locale, reloadKey]);

  const todayCheck = wellness.find((item) => item.recorded_date === today);
  useEffect(() => {
    if (!todayCheck) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
    setCheckMood(todayCheck.mood);
    setCheckSleep(todayCheck.sleep_hours == null ? "" : String(todayCheck.sleep_hours));
    setCheckStress(todayCheck.stress_level);
    setCheckEnergy(todayCheck.energy_level);
  }, [todayCheck]);

  const firstName = name.trim().split(/\s+/)[0] || "";
  const nextDate = summary?.phase?.next_period_date ?? summary?.prediction?.earliest ?? null;
  const daysLeft = today && nextDate ? daysBetween(today, nextDate) : null;
  const cycleDay = summary?.current_cycle_day ?? null;
  const lastPeriod = summary?.last_period_start ?? cycles[0]?.period_start ?? null;
  const canEstimate = daysLeft != null && summary?.prediction;

  const activity = useMemo(() => {
    const rows = [
      ...cycles.slice(0, 5).map((item) => ({
        id: item.id,
        date: item.period_start,
        label: `${t.logPeriod}${item.period_end ? "" : ` · ${t.ongoing}`}`,
        cycle: item as CycleItem | null,
      })),
      ...((trends?.points ?? []) as Trends["points"]).slice(0, 5).map((item, index) => ({
        id: `sym-${item.recorded_date}-${index}`,
        date: item.recorded_date,
        label: item.category ? (t.categories[item.category as keyof typeof t.categories] ?? item.category) : t.navSymptoms,
        cycle: null as CycleItem | null,
      })),
      ...wellness.slice(0, 5).map((item) => ({
        id: item.id,
        date: item.recorded_date,
        label: `${t.checkIn} · ${moodText(t, item.mood)}`,
        cycle: null as CycleItem | null,
      })),
    ];
    return rows.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  }, [cycles, trends, wellness, t]);

  const featured = articles[0] ?? null;
  const compactArticles = articles.slice(1, 4);
  const fallbackNotes = [
    { slug: "stress", image: noteThumb("en-stress"), en: "Some days feel too heavy — what helps?", bn: "কিছুদিন খুব ভারী লাগে — কী করতে পারি?" },
    { slug: "cramps", image: noteThumb("en-cramps"), en: "Why does period pain make it hard to stand?", bn: "মাসিকের ব্যথায় উঠে দাঁড়ানো কেন কঠিন?" },
    { slug: "cycle", image: noteThumb("en-cycle"), en: "How do I track my period without guessing?", bn: "মাসিকের হিসাব কীভাবে রাখব?" },
  ];

  async function saveCheckIn() {
    if (!today) return;
    setCheckSaving(true);
    setCheckError("");
    setCheckSaved(false);
    const body = {
      recorded_date: today,
      mood: checkMood,
      sleep_hours: checkSleep ? Number(checkSleep) : null,
      sleep_quality: null,
      stress_level: checkStress,
      energy_level: checkEnergy,
      notes: null,
    };
    try {
      if (todayCheck) await accountFetch(`/wellness/${todayCheck.id}`, { method: "PATCH", body: JSON.stringify(body) });
      else await accountFetch("/wellness", { method: "POST", body: JSON.stringify(body) });
      setCheckSaved(true);
      setReloadKey((value) => value + 1);
    } catch (reason) {
      setCheckError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setCheckSaving(false);
    }
  }

  const heroValue = canEstimate
    ? daysLeft === 0
      ? (locale === "bn" ? "আজকের কাছাকাছি" : "Around today")
      : (locale === "bn" ? `${daysLeft} দিন বাকি` : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} away`)
    : null;

  return (
    <div className="page-in mx-auto grid w-full max-w-[1280px] gap-5 lg:gap-6">
      <section className="today-hero relative overflow-hidden rounded-[1.4rem] px-5 py-5 sm:px-6 sm:py-5">
        <div className="today-hero-glow" aria-hidden />
        <div className="pointer-events-none absolute -left-1 top-2 opacity-80" aria-hidden>
          <MiniDoodle kind="leaf" className="w-10 rotate-[-14deg] sm:w-11" />
        </div>
        <div className="pointer-events-none absolute top-10 right-3 opacity-90 sm:top-11 sm:right-4" aria-hidden>
          <MiniDoodle kind="flower" className="hr-doodle-float-slow w-10 rotate-8 sm:w-11" />
        </div>
        <div className="pointer-events-none absolute right-12 bottom-0.5 hidden opacity-75 sm:block" aria-hidden>
          <MiniDoodle kind="bloom" className="hr-doodle-float w-9 rotate-6" />
        </div>

        <div className="relative z-[1] grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="min-w-0">
            <span className="today-hero-kicker">
              {locale === "bn" ? "আপনার সুস্থতার জায়গা" : "Your wellness space"}
            </span>
            <h1 className="editorial today-hero-title mt-2">
              {firstName ? `${hello}, ${firstName}` : (locale === "bn" ? "HerRise-এ স্বাগতম" : "Welcome to HerRise")}
            </h1>

            <div className="mt-2.5">
              <p className="today-hero-label">
                {locale === "bn" ? "আনুমানিক পরের মাসিক" : "Estimated next period"}
              </p>
              {canEstimate ? (
                <p className="today-hero-accent mt-1">{heroValue}</p>
              ) : (
                <p className="today-hero-body mt-1 max-w-md">
                  {locale === "bn" ? "চক্রের ধারণা দেখতে মাসিক লগ করুন।" : "Log your period to start seeing cycle insights."}
                </p>
              )}
            </div>

            {(lastPeriod || (canEstimate && nextDate) || cycleDay != null) && (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {lastPeriod && (
                  <div className="today-chip">
                    <span className="today-chip-label">{locale === "bn" ? "শেষ লগ" : "Last logged"}</span>
                    <span className="today-chip-value">{lastPeriod}</span>
                  </div>
                )}
                {canEstimate && nextDate && (
                  <div className="today-chip">
                    <span className="today-chip-label">{locale === "bn" ? "আনুমানিক তারিখ" : "Estimated date"}</span>
                    <span className="today-chip-value">{nextDate}</span>
                  </div>
                )}
                {cycleDay != null && (
                  <div className="today-chip today-chip-accent">
                    <span className="today-chip-label">{t.cycleDay}</span>
                    <span className="today-chip-value">{cycleDay}</span>
                  </div>
                )}
              </div>
            )}

            {summary?.prediction && (
              <p className="today-hero-meta mt-2.5 max-w-xl">
                {summary.prediction.label}
                {summary.disclaimer ? ` · ${summary.disclaimer}` : ""}
              </p>
            )}
            {loading && <p className="today-hero-body mt-2">{t.loading}</p>}
            {error && (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="text-sm font-medium text-[#8a3a4c]">{error}</p>
                <button type="button" className="h-8 rounded-full bg-[#43263f]/10 px-3 text-sm font-medium text-[#43263f]" onClick={() => { setLoading(true); setReloadKey((value) => value + 1); }}>
                  {locale === "bn" ? "আবার" : "Retry"}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="today-hero-cta today-hero-cta-primary"
              onClick={() => {
                setEditingCycle(null);
                setLogOpen(true);
              }}
            >
              {t.logPeriod}
            </button>
            <Link href="/dashboard/period-tracker" className="today-hero-cta today-hero-cta-ghost">
              {locale === "bn" ? "ক্যালেন্ডার দেখুন" : "View calendar"}
            </Link>
          </div>
        </div>
      </section>

      <section className="hr-surface rounded-[1.35rem] p-4 text-ink sm:p-5">
        <CyclePhaseNow summary={summary} />
        <DoctorHint summary={summary} />
      </section>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="relative lg:col-span-7 xl:col-span-8">
          <MiniDoodle kind="leaf" className="pointer-events-none absolute -top-3 -right-2 z-[1] hidden w-10 rotate-12 opacity-50 lg:block" />
          <CyclePreviewCalendar
            refreshKey={reloadKey}
            onLogPeriod={() => {
              setEditingCycle(null);
              setLogOpen(true);
            }}
            onEditCycle={(item) => {
              setEditingCycle(item);
              setLogOpen(true);
            }}
          />
        </div>
        <section className="hr-surface relative overflow-hidden rounded-[1.5rem] p-5 text-ink sm:p-6 lg:col-span-5 xl:col-span-4">
          <MiniDoodle kind="bloom" className="pointer-events-none absolute -right-1 -bottom-1 w-14 opacity-35" />
          <h2 className="relative text-lg font-medium tracking-tight">{locale === "bn" ? "আজ কেমন লাগছে?" : "How are you feeling today?"}</h2>
          {todayCheck && (
            <p className="mt-2 text-sm text-muted">
              {moodText(t, todayCheck.mood)}
              {todayCheck.sleep_hours != null ? ` · ${todayCheck.sleep_hours}h` : ""}
            </p>
          )}
          <div className="mt-4 grid gap-3">
            <MoodSelector value={checkMood} onChange={setCheckMood} />
            <label className="grid gap-1 text-sm">
              <span className="text-muted">{t.sleepHours}</span>
              <input className={fieldClass} type="number" min={0} max={24} step="0.5" value={checkSleep} onChange={(event) => setCheckSleep(event.target.value)} />
            </label>
            <EnergySlider value={checkEnergy} onChange={setCheckEnergy} />
            <StressSlider value={checkStress} onChange={setCheckStress} />
            <SaveError message={checkError} />
            {checkSaved && <p className="text-sm text-plum">{t.saved}</p>}
            <button type="button" disabled={checkSaving} className="hr-cta hr-cta-primary w-full sm:w-fit disabled:opacity-50" onClick={() => void saveCheckIn()}>
              {checkSaving ? t.loading : (locale === "bn" ? "চেক-ইন সেভ" : "Save check-in")}
            </button>
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <section className="hr-surface relative overflow-hidden rounded-[1.5rem] p-5 text-ink sm:p-6 lg:col-span-8">
          <MiniDoodle kind="note" className="pointer-events-none absolute top-4 right-4 w-11 opacity-30" />
          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium tracking-tight">{locale === "bn" ? "জানা ভালো" : "Good things to know"}</h2>
              <p className="mt-1 text-sm text-muted">{locale === "bn" ? "দৈনন্দিন সুস্থতার জন্য সহায়ক পড়া।" : "Helpful reads for everyday wellbeing."}</p>
            </div>
            <Link href="/dashboard/health-library" className="text-sm font-medium text-plum underline-offset-4 hover:underline">
              {locale === "bn" ? "আরও" : "See more"}
            </Link>
          </div>
          {featured ? (
            <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <Link href={`/health-library/${featured.slug}`} className="hr-card group overflow-hidden rounded-[1.25rem]">
                <div className="aspect-[16/10] bg-soft-pink/60">
                  {/* eslint-disable-next-line @next/next/no-img-element -- CSS-sized thumbnail; next/image would need fixed sizes */}
                  <img src={noteThumb(featured.slug.startsWith("bn-") ? featured.slug.replace(/^bn-/, "en-") : featured.slug)} alt="" className="size-full object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-xs tracking-[0.12em] text-plum uppercase">{featured.topic.replaceAll("_", " ")}</p>
                  <h3 className="mt-2 text-xl tracking-tight group-hover:text-plum">{featured.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{featured.summary}</p>
                  <p className="mt-4 text-sm font-medium text-plum">{locale === "bn" ? "পড়ুন" : "Read article"}</p>
                </div>
              </Link>
              <ul className="grid gap-3 content-start">
                {(compactArticles.length > 0 ? compactArticles : fallbackNotes).map((item) => {
                  if ("slug" in item && "en" in item) {
                    return (
                      <li key={item.slug}>
                        <Link href={`/health-library/${locale === "bn" ? "bn" : "en"}-${item.slug}`} className="hr-card flex items-center gap-3 rounded-[1.1rem] p-2.5 pr-3">
                          {/* eslint-disable-next-line @next/next/no-img-element -- CSS-sized thumbnail; next/image would need fixed sizes */}
                          <img src={item.image} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                          <span className="min-w-0">
                            <span className="block text-xs text-plum">{locale === "bn" ? "নোট" : "Note"}</span>
                            <span className="mt-0.5 line-clamp-2 text-sm font-medium">{locale === "bn" ? item.bn : item.en}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  }
                  const article = item as ArticleCard;
                  return (
                    <li key={article.id}>
                      <Link href={`/health-library/${article.slug}`} className="hr-card flex items-center gap-3 rounded-[1.1rem] p-2.5 pr-3">
                        {/* eslint-disable-next-line @next/next/no-img-element -- CSS-sized thumbnail; next/image would need fixed sizes */}
                        <img src={noteThumb(article.slug.startsWith("bn-") ? article.slug.replace(/^bn-/, "en-") : article.slug)} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                        <span className="min-w-0">
                          <span className="block text-xs text-plum">{article.topic.replaceAll("_", " ")}</span>
                          <span className="mt-0.5 line-clamp-2 text-sm font-medium">{article.title}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {fallbackNotes.map((note) => (
                <li key={note.slug}>
                  <Link href={`/health-library/${locale === "bn" ? "bn" : "en"}-${note.slug}`} className="hr-card flex h-full items-center gap-3 rounded-[1.1rem] p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element -- CSS-sized thumbnail; next/image would need fixed sizes */}
                    <img src={note.image} alt="" className="size-12 rounded-xl object-cover" />
                    <span className="text-sm font-medium">{locale === "bn" ? note.bn : note.en}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid gap-5 lg:col-span-4">
          <section className="hr-surface-soft relative overflow-hidden rounded-[1.35rem] p-5 text-ink">
            <MiniDoodle kind="leaf" className="pointer-events-none absolute -right-1 bottom-2 w-12 opacity-40" />
            <h2 className="relative text-base font-medium tracking-tight">{locale === "bn" ? "প্রয়োজনে সেবা খুঁজুন" : "Find care when you need it."}</h2>
            <p className="relative mt-2 text-sm text-muted">{locale === "bn" ? "যাচাই করা সেবার তালিকা।" : "Verified provider directory only."}</p>
            <Link href="/dashboard/doctors" className="hr-cta hr-cta-primary relative mt-4">
              {t.findCare}
            </Link>
          </section>
          <section className="hr-surface relative overflow-hidden rounded-[1.35rem] p-5 text-ink">
            <MiniDoodle kind="sun" className="pointer-events-none absolute top-3 right-3 w-9 opacity-30" />
            <h2 className="relative text-base font-medium tracking-tight">{locale === "bn" ? "সাম্প্রতিক" : "Recent activity"}</h2>
            {activity.length === 0 ? (
              <div className="mt-3">
                <EmptyNote text={locale === "bn" ? "এখনো কোনো লগ নেই। শুরু করতে মাসিক লগ করুন।" : "Nothing logged yet. Start by logging a period."} />
                <button
                  type="button"
                  className="hr-cta hr-cta-secondary mt-3"
                  onClick={() => {
                    setEditingCycle(null);
                    setLogOpen(true);
                  }}
                >
                  {t.logPeriod}
                </button>
              </div>
            ) : (
              <ul className="mt-3 grid gap-2">
                {activity.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-secondary/70 px-3 py-2.5 text-sm">
                    <span className="min-w-0 truncate">{item.label}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      {item.cycle && (
                        <button
                          type="button"
                          className="text-xs font-medium text-plum underline-offset-2 hover:underline"
                          onClick={() => {
                            setEditingCycle(item.cycle);
                            setLogOpen(true);
                          }}
                        >
                          {t.edit}
                        </button>
                      )}
                      <span className="text-xs text-muted">{item.date}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {reminders.filter((item) => item.enabled && item.schedule_config.frequency === "once").slice(0, 2).map((item) => (
              <p key={item.id} className="mt-2 text-xs text-muted">{item.schedule_config.date}: {item.title}</p>
            ))}
          </section>
        </div>
      </div>

      <LogPeriodSheet
        open={logOpen}
        editing={editingCycle}
        onClose={() => {
          setLogOpen(false);
          setEditingCycle(null);
        }}
        onSaved={async () => {
          setReloadKey((value) => value + 1);
        }}
      />
    </div>
  );
}
