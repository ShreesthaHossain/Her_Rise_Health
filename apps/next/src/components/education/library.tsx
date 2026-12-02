"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { accountFetch } from "@/lib/api/account";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { noteThumb } from "@/lib/note-thumbs";
import { DoodleBreak } from "@/components/brand";
import { useMountedLocale } from "@/components/providers";

type Category = { topic: string; title_en: string; title_bn: string; published_count: number };
type Page = { items: ArticleCard[]; total: number; limit: number; offset: number };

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
      }
    : {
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
      };

  useEffect(() => {
    setTopic(params.get("topic") ?? "");
  }, [params]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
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
    <section className="mx-auto grid min-w-0 max-w-6xl gap-8">
      <div className="max-w-2xl">
        <h1 className="editorial text-[clamp(2.2rem,4vw,3.6rem)] text-ink">{copy.title}</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">{copy.lede}</p>
      </div>
      <form className="flex min-w-0 flex-wrap gap-2" onSubmit={(event) => event.preventDefault()} role="search">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={bn ? "পিসিওএস, মাসিকের ব্যথা" : "PCOS, period pain"}
          className="h-12 min-w-0 w-full flex-1 basis-full rounded-xl border border-line bg-surface px-4 text-sm sm:basis-0"
          aria-label={copy.search}
        />
        {query && (
          <button type="button" className="h-12 rounded-xl border border-line px-4 text-sm" onClick={() => setQuery("")}>
            {copy.clear}
          </button>
        )}
      </form>
      <div className="min-w-0">
        <p className="text-xs text-muted">{copy.note}</p>
        <div className="mt-3 flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1">
          <button type="button" className={`h-11 shrink-0 rounded-full border px-4 text-sm ${topic === "" ? "border-plum bg-plum text-primary-foreground" : "border-line bg-surface"}`} onClick={() => setTopic("")}>
            {copy.all}
          </button>
          {topics.map((item) => (
            <button
              key={item.topic}
              type="button"
              className={`h-11 shrink-0 rounded-full border px-4 text-sm ${topic === item.topic ? "border-plum bg-plum text-primary-foreground" : "border-line bg-surface"}`}
              onClick={() => setTopic(item.topic)}
            >
              {bn ? item.title_bn : item.title_en} ({item.published_count})
            </button>
          ))}
        </div>
      </div>
      {failed ? (
        <p className="rounded-2xl border border-line bg-surface p-5 text-sm text-muted">{copy.error}</p>
      ) : items === null ? (
        <p className="text-sm text-muted">{copy.loading}</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-surface p-8 text-sm text-muted">{copy.empty}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((article, index) => (
            <Fragment key={article.id}>
            <article className="flex flex-col rounded-[1.5rem] border border-line bg-surface p-5">
              <div className="flex items-start gap-4">
                <img src={noteThumb(article.slug)} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0">
                  <p className="text-xs tracking-[0.12em] text-plum uppercase">{article.topic.replaceAll("_", " ")}</p>
                  <h2 className="mt-2 text-xl tracking-tight break-words">{article.title}</h2>
                </div>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{article.summary}</p>
              <p className="mt-3 text-xs text-muted">
                {article.language === "bn" ? "বাংলা" : "English"} · {article.reading_minutes} {copy.minutes}
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                <Link href={`${detailBase}/${article.slug}`} className="inline-flex h-11 items-center rounded-xl bg-plum px-4 text-primary-foreground">
                  {copy.read}
                </Link>
                <button type="button" className="inline-flex h-11 items-center rounded-xl border border-line px-4" onClick={() => void bookmark(article.id)}>
                  {copy.save}
                </button>
              </div>
            </article>
            {index < items.length - 1 && (index + 1) % 4 === 0 ? <DoodleBreak index={index} className="col-span-full" /> : null}
            </Fragment>
          ))}
        </div>
      )}
      {items && items.length < total && (
        <button type="button" className="h-11 justify-self-start rounded-xl border border-line px-4 text-sm" onClick={() => void loadMore()}>
          {copy.more}
        </button>
      )}
      {message && (
        <p className="text-sm text-muted">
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
