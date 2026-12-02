"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { CardGapDoodle, DoodleBreak, MiniDoodle, StaggerDoodle } from "@/components/brand";
import { useMountedLocale } from "@/components/providers";

const benefits = [
  ["menstrual", "/dashboard/period-tracker", "/health-library?topic=menstrual_health"],
  ["symptoms", "/dashboard/symptoms", "/health-library?topic=menstrual_health"],
  ["wellness", "/dashboard/mental-wellness", "/health-library?topic=mental_wellness"],
  ["assistant", "/dashboard/ai-assistant", "/health-library/en-pcos"],
  ["library", "/health-library", "/health-library"],
  ["care", "/doctors", "/health-library?topic=healthcare_access"],
  ["reports", "/dashboard/health-reports", "/dashboard/health-reports"],
  ["privacy", "/privacy", "/dashboard/privacy"],
] as const;

const steps = [
  ["/health-library", "learn"],
  ["/dashboard/period-tracker", "track"],
  ["/dashboard/health-reports", "understand"],
  ["/doctors", "support"],
] as const;

export default function FeaturesPage() {
  const { locale } = useMountedLocale();
  const bn = locale === "bn";
  const [signedIn, setSignedIn] = useState(false);
  const [articles, setArticles] = useState<ArticleCard[] | null>(null);
  const copy = bn
    ? {
        title: "আপনার প্রতিটি অংশের জন্য যত্নশীল সাহায্য।",
        lede: "কাজের সরঞ্জাম এবং বোঝার মতো নারী স্বাস্থ্য শিক্ষা, আপনাকে ঘিরে সাজানো।",
        explore: "সুবিধা দেখুন",
        start: "শুরু করুন",
        items: [
          ["মাসিকের হিসাব", "সংরক্ষিত চক্রের ইতিহাস। পরের তারিখ শুধু অনুমান, এবং পর্যাপ্ত হিসাব না থাকলে দেখানো হয় না।", "হিসাব শুরু করুন", "মাসিকের নোট পড়ুন"],
          ["লক্ষণের নোট", "তারিখ, ধরন, মাত্রা, এবং ঐচ্ছিক নোট। যোগ, বদল, এবং মুছে ফেলা যায়। এটি নির্ণয় নয়।", "লক্ষণ লিখুন", "মাসিক বিষয় দেখুন"],
          ["দৈনিক চেক-ইন", "মেজাজ, ঘুম, চাপ, এবং শক্তি। দিনে একটি নোট। মানসিক রোগ নির্ণয় নয়।", "চেক-ইন করুন", "মানসিক সুস্থতা পড়ুন"],
          ["শিক্ষামূলক সহকারী", "নোট থেকে উত্তর, উৎসসহ। নির্ণয় বা ওষুধের ডোজ দেয় না।", "প্রশ্ন করুন", "পিসিওএস নোট পড়ুন"],
          ["স্বাস্থ্য লাইব্রেরি", "বাংলা ও ইংরেজিতে খোঁজা যায়। বিষয় অনুযায়ী ফিল্টার। প্রকাশিত নোটই দেখা যায়।", "লাইব্রেরি খুলুন", "লাইব্রেরি খুলুন"],
          ["সেবা খুঁজুন", "যাচাই করা সরকারি সেবা ও ১৬২৬৩। ব্যক্তিগত ক্লিনিক বানানো হয় না।", "সেবা দেখুন", "সেবা পাওয়ার নোট"],
          ["ব্যক্তিগত রিপোর্ট", "এই অ্যাকাউন্টের চক্র, লক্ষণ, এবং চেক-ইন থেকে সারাংশ। CSV ও PDF আছে।", "রিপোর্ট খুলুন", "রিপোর্ট খুলুন"],
          ["গোপনীয়তা", "সম্মতি, রপ্তানি, এবং অ্যাকাউন্ট নিয়ন্ত্রণ আলাদা পাতায়।", "গোপনীয়তা পড়ুন", "অ্যাকাউন্টের গোপনীয়তা"],
        ],
        how: "কীভাবে এগোয়",
        stepLabels: ["জানুন", "লিখে রাখুন", "বুঝুন", "সেবা খুঁজুন"],
        topics: "প্রকাশিত নোট",
        topicsEmpty: "এই ভাষায় এখন কোনো প্রকাশিত নোট নেই।",
        topicsLoading: "লোড হচ্ছে…",
        read: "পড়ুন",
        supportTitle: "পরে কীভাবে চলতে পারে",
        supportText: "হিসাব, লাইব্রেরি, এবং সেবার তালিকা বিনামূল্যে। সাপোর্ট পাতায় তিনটি অনুরোধ রাখা যায়। কোনো দাম নেই, টাকা কাটা হয় না, এবং কোনো অংশীদার বা ক্লায়েন্ট বানানো হয় না।",
        supportLink: "তিনটি পথ পড়ুন",
        end: "অ্যাকাউন্ট খুললে হিসাব, নোট, এবং সহকারী খোলে।",
        cta: "HerRise অ্যাকাউন্ট খুলুন",
        dash: "আপনার ড্যাশবোর্ডে যান",
      }
    : {
        title: "Thoughtful care for every part of you.",
        lede: "Explore practical tools and understandable women's health education, designed around you.",
        explore: "Explore features",
        start: "Get started",
        items: [
          ["Menstrual tracking", "Recorded cycle history. A next date is an estimate, and it stays hidden until enough gaps are saved.", "Start period tracking", "Read menstrual notes"],
          ["Symptom tracking", "Date, category, severity, and optional notes. Add, edit, and delete. This is not a diagnosis.", "Log a symptom", "Browse menstrual topics"],
          ["Wellness check-ins", "Mood, sleep, stress, and energy. One note per day. Not a mental health diagnosis.", "Open check-in", "Read mental wellbeing"],
          ["Educational assistant", "Answers come from notes and show a source. It does not diagnose or give a dose.", "Ask a health question", "Read about PCOS"],
          ["Health library", "Searchable notes in Bangla and English, filtered by topic. Only published notes are listed.", "Open the library", "Open the library"],
          ["Find care", "Verified public services in Dhaka, plus helpline 16263. Private clinics are not invented.", "Find healthcare support", "Read about getting care"],
          ["Personal health reports", "A summary of cycle, symptom, and check-in records saved on this account. CSV and PDF are available.", "Open reports", "Open reports"],
          ["Privacy and account control", "Consents, export, and account controls live on their own pages.", "Read the privacy note", "Open account privacy"],
        ],
        how: "How it works",
        stepLabels: ["Learn", "Track", "Understand", "Find support"],
        topics: "Published notes",
        topicsEmpty: "No published note is available in this language yet.",
        topicsLoading: "Loading…",
        read: "Read",
        supportTitle: "How it can be supported later",
        supportText: "Tracking, the library, and the care list stay free. The support page can save a request for each of the three paths. No price is charged, and no partner or client is created.",
        supportLink: "Read the three paths",
        end: "An account opens tracking, notes, and the assistant.",
        cta: "Create your HerRise account",
        dash: "Go to your dashboard",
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
    <article className="page-in mx-auto min-w-0 max-w-6xl px-4 py-10 sm:px-5 sm:py-16 md:px-8">
      <p className="eyebrow">HerRise</p>
      <h1 className="editorial mt-4 max-w-3xl text-[clamp(2.3rem,4.5vw,4rem)] text-ink">{copy.title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{copy.lede}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href="#features" className="inline-flex h-12 items-center rounded-xl bg-plum px-6 text-sm text-primary-foreground">
          {copy.explore}
        </a>
        <Link href={signedIn ? "/dashboard" : "/register"} className="inline-flex h-12 items-center rounded-full border border-line bg-surface px-6 text-sm text-plum">
          {copy.start}
        </Link>
      </div>
      <ol id="features" className="mt-14 grid gap-5">
        {copy.items.map(([title, text, primary, secondary], index) => {
          const [key, primaryHref, secondaryHref] = benefits[index];
          const second = key === "assistant" && bn ? "/health-library/bn-pcos" : secondaryHref;
          return (
            <Fragment key={title}>
            <li className={`relative ${index % 2 === 1 ? "lg:ml-[12%]" : "lg:mr-[12%]"}`}>
              <StaggerDoodle index={index} />
              <section className="rounded-[1.75rem] border border-line bg-surface p-5 sm:p-7 md:p-9">
                <p className="editorial text-3xl text-lilac">{`0${index + 1}`}</p>
                <h2 className="mt-3 text-2xl tracking-tight">{title}</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{text}</p>
                <div className="mt-5 flex flex-wrap gap-3 text-sm">
                  <Link href={primaryHref} className="inline-flex h-11 items-center rounded-xl bg-plum px-4 text-primary-foreground">
                    {primary}
                  </Link>
                  {second !== primaryHref && (
                    <Link href={second} className="inline-flex h-11 items-center rounded-xl border border-line px-4">
                      {secondary}
                    </Link>
                  )}
                </div>
              </section>
            </li>
            {index < copy.items.length - 1 ? (
              <li>
                <CardGapDoodle index={index} />
              </li>
            ) : null}
            </Fragment>
          );
        })}
      </ol>
      <section className="relative mt-16">
        <MiniDoodle kind="sun" className="pointer-events-none absolute -top-2 right-[4%] hidden w-14 rotate-6 sm:block" />
        <h2 className="text-2xl tracking-tight">{copy.how}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([href], index) => (
            <li key={href}>
              <Link href={href} className="block h-full rounded-2xl border border-line bg-surface p-5">
                <p className="editorial text-3xl text-plum/70">{`0${index + 1}`}</p>
                <p className="mt-3">{copy.stepLabels[index]}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-16">
        <h2 className="text-2xl tracking-tight">{copy.topics}</h2>
        {articles === null ? (
          <p className="mt-4 text-sm text-muted">{copy.topicsLoading}</p>
        ) : articles.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{copy.topicsEmpty}</p>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <Fragment key={article.id}>
              <li>
                <Link href={`/health-library/${article.slug}`} className="block h-full rounded-[1.5rem] border border-line bg-surface p-5">
                  <p className="text-xs text-plum">{article.topic.replaceAll("_", " ")}</p>
                  <h3 className="mt-2 text-lg tracking-tight">{article.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{article.summary}</p>
                  <p className="mt-4 text-sm font-medium text-plum">{copy.read}</p>
                </Link>
              </li>
              {index < articles.length - 1 && (index + 1) % 3 === 0 ? (
                <li className="col-span-full">
                  <DoodleBreak index={index} />
                </li>
              ) : null}
              </Fragment>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-16 rounded-[1.75rem] border border-line bg-surface px-5 py-8 sm:px-7 sm:py-10">
        <h2 className="text-2xl tracking-tight">{copy.supportTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{copy.supportText}</p>
        <Link href="/support" className="mt-5 inline-flex h-11 items-center text-sm font-medium text-plum">{copy.supportLink}</Link>
      </section>
      <section className="mt-16 rounded-[1.75rem] bg-panel px-5 py-10 text-panel-foreground sm:px-7 sm:py-12">
        <p className="max-w-xl text-lg">{copy.end}</p>
        <Link href={signedIn ? "/dashboard" : "/register"} className="mt-6 inline-flex h-12 items-center rounded-full bg-paper px-6 text-sm font-medium text-paper-ink">
          {signedIn ? copy.dash : copy.cta}
        </Link>
      </section>
    </article>
  );
}
