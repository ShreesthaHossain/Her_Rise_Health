"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { accountFetch } from "@/lib/api/account";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { noteThumb } from "@/lib/note-thumbs";
import { DoodleBreak, MiniDoodle } from "@/components/brand";
import { useMountedLocale } from "@/components/providers";

type Category = { topic: string; title_en: string; title_bn: string; published_count: number };
type Page = { items: ArticleCard[]; total: number; limit: number; offset: number };

const cardTones = ["benefit-tone-rose", "benefit-tone-mint", "benefit-tone-blush", "benefit-tone-soft"] as const;

export function LibraryBrowser({ detailBase }: { detailBase: string }) {
  const { locale } = useMountedLocale();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [topic, setTopic] = useState("");
  const [items, setItems] = useState<ArticleCard[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);
  const [topics, setTopics] = useState<Category[]>([]);
  const [message, setMessage] = useState("");
  const bn = locale === "bn";
  const copy = bn
    ? {
        kicker: "স্বাস্থ্য লাইব্রেরি",
        title: "নিজের শরীর বুঝুন। সুস্থতার দায়িত্ব নিন।",
        lede: "বাংলা ও ইংরেজিতে সহজ স্বাস্থ্য শিক্ষা। এখানে শুধু প্রকাশিত নোট। একটি নোট রোগ নির্ণয় নয়, এবং কোনো চিকিৎসক এগুলো রিভিউ করেননি।",
        search: "খুঁজুন",
        clear: "মুছুন",
        all: "সব বিষয়",
        empty: "এই খোঁজে কোনো প্রকাশিত নোট নেই।",
        error: "লাইব্রেরি এখন লোড হয়নি।",
        loading: "লোড হচ্ছে…",
        read: "পড়ুন",
        save: "সেভ",
        more: "আরও দেখুন",
        saved: "সেভ হয়েছে।",
        signIn: "সেভ করতে প্রবেশ করুন।",
        minutes: "মিনিট",
        note: "বিষয়ের নাম রোগের নাম নয়।",
        results: "প্রকাশিত নোট",
      }
    : {
        kicker: "Health library",
        title: "Understand your body. Own your wellbeing.",
        lede: "Reliable, plain-language women's health education, in Bangla and English. Only published notes are listed. A note is not a diagnosis, and a clinician has not reviewed these pages.",
        search: "Search",
        clear: "Clear",
        all: "All topics",
        empty: "No published note matches this search.",
        error: "The library could not be loaded.",
        loading: "Loading…",
        read: "Read",
        save: "Save",
        more: "Load more",
        saved: "Saved.",
        signIn: "Sign in to save an article.",
        minutes: "min",
        note: "Category names are not diagnoses.",
        results: "Published notes",
      };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
    setTopic(params.get("topic") ?? "");
  }, [params]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starts a load when its inputs change
    setItems(null);
    const search = new URLSearchParams();
    if (debounced.trim()) search.set("q", debounced.trim());
    if (topic) search.set("topic", topic);
    search.set("language", locale);
    search.set("limit", "12");
    publicEducation<Page>(`/education/articles?${search.toString()}`).then((page) => {
      if (!active) return;
      setFailed(page === null);
      setItems(page?.items ?? []);
      setTotal(page?.total ?? 0);
    });
    publicEducation<Category[]>("/education/articles/categories").then((rows) => {
      if (active && rows) setTopics(rows);
    });
    return () => {
      active = false;
    };
  }, [debounced, topic, locale]);

  async function loadMore() {
    const search = new URLSearchParams();
    if (debounced.trim()) search.set("q", debounced.trim());
    if (topic) search.set("topic", topic);
    search.set("language", locale);
    search.set("limit", "12");
    search.set("offset", String(items?.length ?? 0));
    const page = await publicEducation<Page>(`/education/articles?${search.toString()}`);
    if (!page) {
      setFailed(true);
      return;
    }
    setItems((current) => [...(current ?? []), ...page.items]);
    setTotal(page.total);
  }

  async function bookmark(id: string) {
    try {
      await accountFetch("/bookmarks", { method: "POST", body: JSON.stringify({ article_id: id }) });
      setMessage(copy.saved);
    } catch (caught) {
      const text = caught instanceof Error ? caught.message : "";
      setMessage(text === "Sign in required." ? copy.signIn : text || copy.signIn);
    }
  }

  return (
    <section className="page-in mx-auto grid min-w-0 max-w-6xl gap-8 pb-6">
      <header className="library-hero hr-panel relative overflow-hidden rounded-[1.8rem] p-6 sm:p-8">
        <MiniDoodle kind="note" className="pointer-events-none absolute -right-2 top-4 w-16 opacity-35 sm:w-20" />
        <MiniDoodle kind="leaf" className="pointer-events-none absolute right-16 -bottom-2 hidden w-12 opacity-30 sm:block" />
        <p className="text-xs tracking-[0.16em] text-plum uppercase">{copy.kicker}</p>
        <h1 className="editorial relative z-[1] mt-3 max-w-2xl text-[clamp(2rem,4vw,3.3rem)] text-ink">{copy.title}</h1>
        <p className="relative z-[1] mt-4 max-w-2xl text-base leading-relaxed text-muted">{copy.lede}</p>
      </header>

      <form className="grid gap-3" onSubmit={(event) => event.preventDefault()} role="search">
        <label className="relative block min-w-0">
          <span className="sr-only">{copy.search}</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={bn ? "পিসিওএস, মাসিকের ব্যথা" : "PCOS, period pain"}
            className="h-12 w-full rounded-full border border-line bg-surface pr-24 pl-11 text-sm outline-none transition focus:border-plum/35"
            aria-label={copy.search}
          />
          {query && (
            <button
              type="button"
              className="absolute top-1/2 right-2 h-8 -translate-y-1/2 rounded-full px-3 text-sm text-plum"
              onClick={() => setQuery("")}
            >
              {copy.clear}
            </button>
          )}
        </label>
        <div className="min-w-0">
          <p className="text-xs text-muted">{copy.note}</p>
          <div className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              className={`h-10 shrink-0 rounded-full border px-4 text-sm transition ${topic === "" ? "border-plum bg-plum text-primary-foreground" : "border-line bg-surface hover:border-plum/30"}`}
              onClick={() => setTopic("")}
            >
              {copy.all}
            </button>
            {topics.map((item) => (
              <button
                key={item.topic}
                type="button"
                className={`h-10 shrink-0 rounded-full border px-4 text-sm transition ${topic === item.topic ? "border-plum bg-plum text-primary-foreground" : "border-line bg-surface hover:border-plum/30"}`}
                onClick={() => setTopic(item.topic)}
              >
                {bn ? item.title_bn : item.title_en}
                <span className="ml-1.5 opacity-70">({item.published_count})</span>
              </button>
            ))}
          </div>
        </div>
      </form>

      {failed ? (
        <p className="rounded-[1.5rem] border border-line bg-surface p-5 text-sm text-muted" role="alert">
          {copy.error}
        </p>
      ) : items === null ? (
        <p className="text-sm text-muted">{copy.loading}</p>
      ) : items.length === 0 ? (
        <p className="rounded-[1.5rem] border border-dashed border-line bg-surface p-8 text-sm text-muted">{copy.empty}</p>
      ) : (
        <div className="grid gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg tracking-tight text-ink">{copy.results}</h2>
            <p className="text-sm text-muted">{total}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((article, index) => {
              const tone = cardTones[index % cardTones.length];
              const featured = index === 0 && !debounced && !topic;
              return (
                <Fragment key={article.id}>
                  <article
                    className={`library-card group benefit-tile ${tone} ${featured ? "md:col-span-2" : ""}`}
                    style={{ animationDelay: `${70 + index * 45}ms` }}
                  >
                    <div className={`flex h-full gap-4 ${featured ? "flex-col sm:flex-row sm:items-stretch" : "flex-col"}`}>
                      <div className={`relative shrink-0 overflow-hidden rounded-[1.25rem] ${featured ? "aspect-[16/10] w-full sm:aspect-auto sm:w-56 lg:w-64" : "aspect-[16/10] w-full"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- CSS-sized thumbnail; next/image would need fixed sizes */}
                        <img
                          src={noteThumb(article.slug)}
                          alt=""
                          className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="text-xs tracking-[0.12em] text-plum uppercase">{article.topic.replaceAll("_", " ")}</p>
                        <h2 className={`mt-2 tracking-tight break-words text-ink transition group-hover:text-plum ${featured ? "text-2xl" : "text-xl"}`}>
                          {article.title}
                        </h2>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{article.summary}</p>
                        <p className="mt-3 text-xs text-muted">
                          {article.language === "bn" ? "বাংলা" : "English"} · {article.reading_minutes} {copy.minutes}
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          <Link href={`${detailBase}/${article.slug}`} className="hr-cta hr-cta-primary h-11 px-5">
                            {copy.read}
                          </Link>
                          <button type="button" className="hr-cta hr-cta-secondary h-11" onClick={() => void bookmark(article.id)}>
                            {copy.save}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                  {index < items.length - 1 && (index + 1) % 4 === 0 ? <DoodleBreak index={index} className="col-span-full" /> : null}
                </Fragment>
              );
            })}
          </div>
        </div>
      )}

      {items && items.length < total && (
        <button type="button" className="hr-cta hr-cta-secondary justify-self-start" onClick={() => void loadMore()}>
          {copy.more}
        </button>
      )}
      {message && (
        <p className="text-sm text-muted" role="status">
          {message}{" "}
          {message === copy.signIn && (
            <Link href="/login" className="text-plum underline">
              {bn ? "প্রবেশ" : "Sign in"}
            </Link>
          )}
        </p>
      )}
    </section>
  );
}
