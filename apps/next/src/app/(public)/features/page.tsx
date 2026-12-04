"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MiniDoodle } from "@/components/brand";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { noteThumb } from "@/lib/note-thumbs";
import { useMountedLocale } from "@/components/providers";

const features = [
  ["menstrual", "/dashboard/period-tracker", "calendar"],
  ["symptoms", "/dashboard/symptoms", "note"],
  ["wellness", "/dashboard/mental-wellness", "bloom"],
  ["assistant", "/dashboard/ai-assistant", "sun"],
  ["library", "/health-library", "note"],
  ["care", "/doctors", "leaf"],
  ["reports", "/dashboard/health-reports", "calendar"],
  ["privacy", "/privacy", "flower"],
] as const;

const featureTones = ["benefit-tone-rose", "benefit-tone-mint", "benefit-tone-blush", "benefit-tone-soft"] as const;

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
        open: "খুলুন",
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
        open: "Open",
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
      <p className="text-xs tracking-[0.16em] text-muted uppercase">{bn ? "সুবিধাসমূহ" : "All features"}</p>
      <h1 className="editorial mt-3 max-w-2xl text-[clamp(2rem,4vw,3.2rem)] text-ink">{copy.title}</h1>
      <p className="mt-3 max-w-lg text-muted">{copy.lede}</p>
      <Link href={signedIn ? "/dashboard" : "/register"} className="hr-cta hr-cta-primary mt-8 h-12 px-6">
        {copy.start}
      </Link>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-2">
        {copy.items.map(([title, text], index) => {
          const [, href, doodle] = features[index];
          const tone = featureTones[index % featureTones.length];
          return (
            <li key={title} className="benefit-tile" style={{ animationDelay: `${70 + index * 55}ms` }}>
              <Link href={href} className={`benefit-card group ${tone}`}>
                <MiniDoodle
                  kind={doodle}
                  className="pointer-events-none absolute -right-1 -bottom-1 w-16 opacity-40 transition duration-300 group-hover:translate-x-[-4px] group-hover:translate-y-[-6px] group-hover:opacity-70 sm:w-[4.5rem]"
                />
                <div className="relative z-[1] flex items-start justify-between gap-3">
                  <span className="editorial text-[1.85rem] leading-none text-plum/40">0{index + 1}</span>
                  <span
                    className="grid size-9 place-items-center rounded-full border border-line/80 bg-surface/70 text-sm text-plum opacity-70 transition duration-300 group-hover:translate-x-0.5 group-hover:bg-plum group-hover:text-primary-foreground group-hover:opacity-100"
                    aria-hidden
                  >
                    →
                  </span>
                </div>
                <div className="relative z-[1] mt-auto pt-8">
                  <h2 className="text-xl tracking-tight text-ink transition group-hover:text-plum">{title}</h2>
                  <p className="mt-2 max-w-[18rem] text-sm leading-relaxed text-muted">{text}</p>
                  <span className="mt-4 inline-flex text-sm font-medium text-plum underline-offset-4 group-hover:underline">
                    {copy.open}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="mt-16">
        <h2 className="editorial text-[clamp(1.6rem,3vw,2.2rem)] tracking-tight text-ink">{copy.topics}</h2>
        {articles === null ? (
          <p className="mt-3 text-sm text-muted">{copy.topicsLoading}</p>
        ) : articles.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{copy.topicsEmpty}</p>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <li key={article.id} className="benefit-tile" style={{ animationDelay: `${60 + index * 50}ms` }}>
                <Link
                  href={`/health-library/${article.slug}`}
                  className="group flex h-full min-h-[8.5rem] gap-3 overflow-hidden rounded-[1.45rem] border border-line bg-surface p-4 transition duration-300 hover:-translate-y-1 hover:border-plum/25 hover:shadow-[0_18px_36px_-28px_color-mix(in_srgb,var(--plum)_55%,transparent)] sm:p-5"
                >
                  <img
                    src={noteThumb(article.slug)}
                    alt=""
                    className="size-16 shrink-0 rounded-2xl object-cover sm:size-[4.5rem]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="text-xs tracking-[0.12em] text-plum uppercase">{article.topic.replaceAll("_", " ")}</p>
                      <h3 className="mt-1.5 text-base tracking-tight transition group-hover:text-plum">{article.title}</h3>
                    </div>
                    <p className="mt-4 text-sm font-medium text-plum underline-offset-4 group-hover:underline">{copy.read}</p>
                  </div>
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
