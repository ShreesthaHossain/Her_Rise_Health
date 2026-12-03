"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { useMountedLocale } from "@/components/providers";

const benefits = [
  ["menstrual", "/dashboard/period-tracker"],
  ["symptoms", "/dashboard/symptoms"],
  ["wellness", "/dashboard/mental-wellness"],
  ["assistant", "/dashboard/ai-assistant"],
  ["library", "/health-library"],
  ["care", "/doctors"],
  ["reports", "/dashboard/health-reports"],
  ["privacy", "/privacy"],
] as const;

export default function FeaturesPage() {
  const { locale } = useMountedLocale();
  const bn = locale === "bn";
  const [signedIn, setSignedIn] = useState(false);
  const [articles, setArticles] = useState<ArticleCard[] | null>(null);
  const copy = bn
    ? {
        title: "সুবিধা",
        lede: "হিসাব, নোট, এবং সেবা খোঁজা — এক জায়গায়।",
        start: "শুরু করুন",
        items: [
          ["মাসিকের হিসাব", "সংরক্ষিত চক্র। অনুমান আলাদা।"],
          ["লক্ষণের নোট", "তারিখ, ধরন, মাত্রা। নির্ণয় নয়।"],
          ["দৈনিক চেক-ইন", "মেজাজ, ঘুম, চাপ।"],
          ["শিক্ষামূলক সহকারী", "নোট থেকে উত্তর, উৎসসহ।"],
          ["স্বাস্থ্য লাইব্রেরি", "বাংলা ও ইংরেজি নোট।"],
          ["সেবা খুঁজুন", "যাচাই করা সেবা।"],
          ["ব্যক্তিগত রিপোর্ট", "এই অ্যাকাউন্টের সারাংশ।"],
          ["গোপনীয়তা", "সম্মতি ও অ্যাকাউন্ট নিয়ন্ত্রণ।"],
        ],
        topics: "প্রকাশিত নোট",
        topicsEmpty: "এই ভাষায় এখন কোনো নোট নেই।",
        topicsLoading: "লোড…",
        read: "পড়ুন",
        end: "অ্যাকাউন্ট খুললে সব খোলে।",
        cta: "অ্যাকাউন্ট খুলুন",
        dash: "ড্যাশবোর্ড",
      }
    : {
        title: "Features",
        lede: "Tracking, notes, and care discovery — in one place.",
        start: "Get started",
        items: [
          ["Menstrual tracking", "Recorded cycles. Estimates stay labeled."],
          ["Symptom notes", "Date, type, severity. Not a diagnosis."],
          ["Daily check-in", "Mood, sleep, stress."],
          ["Educational assistant", "Answers from notes, with a source."],
          ["Health library", "Bangla and English notes."],
          ["Find care", "Verified services only."],
          ["Personal reports", "Summary from this account."],
          ["Privacy", "Consent and account controls."],
        ],
        topics: "Published notes",
        topicsEmpty: "No published note in this language yet.",
        topicsLoading: "Loading…",
        read: "Read",
        end: "An account opens tracking, notes, and care tools.",
        cta: "Create account",
        dash: "Go to dashboard",
      };

  useEffect(() => {
    if (!supabaseConfigured()) return;
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
  }, []);

  useEffect(() => {
    let active = true;
    publicEducation<{ items: ArticleCard[] }>(`/education/articles?language=${locale}&limit=6`).then((page) => {
      if (active) setArticles(page?.items ?? []);
    });
    return () => {
      active = false;
    };
  }, [locale]);

  return (
    <article className="page-in mx-auto min-w-0 max-w-6xl px-4 py-10 sm:px-5 sm:py-14 md:px-8">
      <h1 className="editorial max-w-2xl text-[clamp(2rem,4vw,3.2rem)] text-ink">{copy.title}</h1>
      <p className="mt-3 max-w-lg text-muted">{copy.lede}</p>
      <Link href={signedIn ? "/dashboard" : "/register"} className="hr-cta hr-cta-primary mt-8 h-12 px-6">
        {copy.start}
      </Link>

      <ul className="mt-12 grid gap-0 sm:grid-cols-2">
        {copy.items.map(([title, text], index) => {
          const [, href] = benefits[index];
          return (
            <li key={title}>
              <Link href={href} className="group flex min-h-16 flex-col justify-center border-b border-line py-4 transition hover:text-plum">
                <span className="flex items-baseline gap-3">
                  <span className="w-7 text-xs tracking-[0.14em] text-lilac">0{index + 1}</span>
                  <span className="text-lg tracking-tight">{title}</span>
                </span>
                <span className="mt-1 pl-10 text-sm text-muted group-hover:text-plum/80">{text}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="mt-14">
        <h2 className="text-xl tracking-tight">{copy.topics}</h2>
        {articles === null ? (
          <p className="mt-3 text-sm text-muted">{copy.topicsLoading}</p>
        ) : articles.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.topicsEmpty}</p>
        ) : (
          <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <li key={article.id}>
                <Link href={`/health-library/${article.slug}`} className="block rounded-[1.35rem] border border-line bg-surface p-4 transition hover:border-plum/25">
                  <h3 className="text-base tracking-tight">{article.title}</h3>
                  <p className="mt-3 text-sm font-medium text-plum">{copy.read}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14 rounded-[1.75rem] bg-panel px-5 py-10 text-panel-foreground sm:px-7">
        <p className="max-w-md text-lg">{copy.end}</p>
        <Link href={signedIn ? "/dashboard" : "/register"} className="mt-6 inline-flex h-12 items-center rounded-full bg-paper px-6 text-sm font-medium text-paper-ink">
          {signedIn ? copy.dash : copy.cta}
        </Link>
      </section>
    </article>
  );
}
