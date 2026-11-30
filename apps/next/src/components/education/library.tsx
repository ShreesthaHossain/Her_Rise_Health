"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { accountFetch } from "@/lib/api/account";
import { publicEducation, type ArticleCard } from "@/lib/education";
import { useMountedLocale } from "@/components/providers";

export function LibraryBrowser({ detailBase }: { detailBase: string }) {
  const { locale } = useMountedLocale();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [items, setItems] = useState<ArticleCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [topics, setTopics] = useState<{ topic: string; published_count: number }[]>([]);
  const [message, setMessage] = useState("");
  const title = locale === "bn" ? "স্বাস্থ্য লাইব্রেরি" : "Health library";
  const lede = locale === "bn"
    ? "শুধু প্রকাশিত লেখা এখানে আসে। নাম বা পরিসংখ্যান বানানো হয় না।"
    : "Only published articles appear here. Names and statistics are not invented.";

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (topic) params.set("topic", topic);
    params.set("language", locale);
    publicEducation<{ items: ArticleCard[] }>(`/education/articles?${params.toString()}`).then((page) => {
      if (!active) return;
      setFailed(page === null);
      setItems(page?.items ?? []);
    });
    publicEducation<{ topic: string; published_count: number }[]>("/education/articles/categories").then((rows) => {
      if (active && rows) setTopics(rows);
    });
    return () => {
      active = false;
    };
  }, [query, topic, locale]);

  async function bookmark(id: string) {
    try {
      await accountFetch("/bookmarks", { method: "POST", body: JSON.stringify({ article_id: id }) });
      setMessage(locale === "bn" ? "সেভ হয়েছে।" : "Saved.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "The article could not be saved.");
    }
  }

  return (
    <section className="grid gap-5">
      <div>
        <h1 className="font-heading text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{lede}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={locale === "bn" ? "খুঁজুন" : "Search"}
          className="h-11 rounded-full border border-line bg-card px-4 text-sm"
          aria-label={locale === "bn" ? "খুঁজুন" : "Search articles"}
        />
        <select value={topic} onChange={(event) => setTopic(event.target.value)} className="h-11 rounded-full border border-line bg-card px-3 text-sm" aria-label="Topic">
          <option value="">{locale === "bn" ? "সব বিষয়" : "All topics"}</option>
          {topics.map((item) => (
            <option key={item.topic} value={item.topic}>
              {item.topic} ({item.published_count})
            </option>
          ))}
        </select>
      </div>
      {failed ? (
        <p className="rounded-[1.6rem] bg-card p-5 text-sm text-muted ring-1 ring-white/80">
          {locale === "bn" ? "লাইব্রেরি এখন লোড হয়নি।" : "The library could not be loaded."}
        </p>
      ) : items === null ? (
        <p className="text-sm text-muted">{locale === "bn" ? "লোড হচ্ছে…" : "Loading…"}</p>
      ) : items.length === 0 ? (
        <p className="rounded-[1.6rem] bg-card p-5 text-sm text-muted ring-1 ring-white/80">
          {locale === "bn" ? "এই ফিল্টারে কোনো প্রকাশিত লেখা নেই।" : "No published article matches this filter."}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((article) => (
            <article key={article.id} className="rounded-[1.6rem] bg-card p-5 ring-1 ring-white/80">
              <p className="text-xs text-plum">{article.topic}</p>
              <h2 className="mt-2 text-xl">{article.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{article.summary}</p>
              <p className="mt-3 text-xs text-muted">
                {article.language} · {article.reading_minutes} min
                {article.reviewed_at ? ` · ${article.reviewed_at.slice(0, 10)}` : ""}
              </p>
              <div className="mt-4 flex gap-3 text-sm">
                <Link href={`${detailBase}/${article.slug}`} className="rounded-full bg-plum px-4 py-2 text-white">
                  {locale === "bn" ? "পড়ুন" : "Read"}
                </Link>
                <button type="button" className="rounded-full bg-ivory px-4 py-2" onClick={() => void bookmark(article.id)}>
                  {locale === "bn" ? "সেভ" : "Save"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {message && <p className="text-sm text-muted">{message}</p>}
    </section>
  );
}
