"use client";

import Link from "next/link";
import { useEffect } from "react";
import { noteThumb } from "@/lib/note-thumbs";
import { ArticleActions } from "@/components/education/article-actions";
import { useLocale } from "@/components/providers";

export type ArticleDetail = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  topic: string;
  language: string;
  reviewed_at: string | null;
  reading_minutes: number;
  sources: { source_title: string; source_url: string; publisher: string | null }[];
  related: { slug: string; title: string }[];
  other_language_slug: string | null;
  disclaimer: string;
  clinician_reviewed_rules: boolean;
  source_check: string;
};

function goToArticle(slug: string) {
  // Full load so the server always renders the paired note. Soft client
  // navigation was leaving the English body on screen while locale said Bangla.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full page load on purpose so the server renders with the new state
  window.location.assign(`/health-library/${slug}`);
}

export function ArticleReader({ article }: { article: ArticleDetail }) {
  const { locale, setLocale, ready } = useLocale();
  const bn = article.language === "bn";
  const enSlug = article.language === "en" ? article.slug : article.other_language_slug?.startsWith("en-") ? article.other_language_slug : null;
  const bnSlug = article.language === "bn" ? article.slug : article.other_language_slug?.startsWith("bn-") ? article.other_language_slug : null;

  function openLanguage(next: "en" | "bn") {
    const target = next === "en" ? enSlug : bnSlug;
    if (!target) return;
    setLocale(next);
    if (target === article.slug) return;
    goToArticle(target);
  }

  // Header language toggle should also swap the open note when a pair exists.
  useEffect(() => {
    if (!ready) return;
    if (locale === article.language) return;
    const target = locale === "bn" ? bnSlug : enSlug;
    if (!target || target === article.slug) return;
    goToArticle(target);
  }, [ready, locale, article.language, article.slug, bnSlug, enSlug]);

  const image = noteThumb(article.slug);
  const copy = bn
    ? {
        library: "লাইব্রেরি",
        minutes: "মিনিট",
        seekTitle: "কখন সাহায্য নেবেন",
        seekText:
          "সতর্ক সংকেত ব্যক্তিভেদে আলাদা। এই পাতায় পর্যালোচিত নোটে যা নেই, তা যোগ করা হয়নি। জরুরি সাহায্য লাগলে স্থানীয় জরুরি সেবায় যোগাযোগ করুন। বাংলাদেশে জাতীয় জরুরি হেল্পলাইন ৯৯৯।",
        sources: "উৎস",
        noSources: "এই নোটের সাথে কোনো উৎস সেভ নেই।",
        related: "সম্পর্কিত",
        noReview: "কোনো রিভিউ তারিখ সেভ নেই",
        rules: "এই নিরাপত্তা নিয়ম এখনো চিকিৎসক রিভিউ করেননি।",
        langLabel: "পড়ার ভাষা",
        en: "English",
        bnLabel: "বাংলা",
        missing: "এই ভাষায় প্রকাশিত নোট নেই",
      }
    : {
        library: "Library",
        minutes: "min",
        seekTitle: "When to seek care",
        seekText:
          "Warning signs depend on the person. This page does not add warning signs that are not in the reviewed article. If you may need urgent help, contact local emergency services. In Bangladesh the national emergency helpline is 999.",
        sources: "Sources",
        noSources: "No source was stored with this article.",
        related: "Related",
        noReview: "no review date is stored",
        rules: "These safety rules have not been reviewed by a clinician.",
        langLabel: "Reading language",
        en: "English",
        bnLabel: "বাংলা",
        missing: "No published note in this language",
      };

  return (
    <article
      lang={article.language}
      className={`article-reader mx-auto min-w-0 max-w-3xl px-4 py-10 sm:py-16 ${bn ? "article-reader-bn" : ""}`}
    >
      <p className="text-sm text-muted">
        <Link href="/health-library">{copy.library}</Link>
        <span> / {article.topic.replaceAll("_", " ")}</span>
      </p>

      <div className="mt-5 overflow-hidden rounded-[1.6rem] border border-line">
        {/* eslint-disable-next-line @next/next/no-img-element -- CSS-sized thumbnail; next/image would need fixed sizes */}
        <img src={image} alt="" className="aspect-[16/9] w-full object-cover" />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-[0.08em] text-plum uppercase">{copy.langLabel}</p>
        <div className="inline-flex rounded-full border border-line bg-surface p-1" role="group" aria-label={copy.langLabel}>
          <button
            type="button"
            disabled={!enSlug}
            aria-current={article.language === "en" ? "true" : undefined}
            title={!enSlug ? copy.missing : undefined}
            onClick={() => openLanguage("en")}
            className={`rounded-full px-4 py-2 text-sm transition disabled:opacity-40 ${article.language === "en" ? "bg-plum text-primary-foreground" : "text-plum hover:bg-secondary"}`}
          >
            {copy.en}
          </button>
          <button
            type="button"
            disabled={!bnSlug}
            aria-current={article.language === "bn" ? "true" : undefined}
            title={!bnSlug ? copy.missing : undefined}
            onClick={() => openLanguage("bn")}
            className={`rounded-full px-4 py-2 text-sm transition disabled:opacity-40 ${article.language === "bn" ? "bg-plum text-primary-foreground" : "text-plum hover:bg-secondary"}`}
          >
            {copy.bnLabel}
          </button>
        </div>
      </div>

      <h1 className="article-title mt-5 text-[clamp(2rem,4vw,3.2rem)] tracking-tight text-ink">{article.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{article.summary}</p>
      <p className="mt-3 text-xs text-muted">
        {bn ? "বাংলা" : "English"} · {article.reading_minutes} {copy.minutes}
        {article.reviewed_at ? ` · ${article.reviewed_at.slice(0, 10)}` : ` · ${copy.noReview}`}
      </p>

      <ArticleActions articleId={article.id} otherSlug={null} readingLanguage={article.language === "bn" ? "bn" : "en"} />

      <div className="article-body mt-6 grid gap-4 leading-relaxed">
        {article.content.split("\n\n").map((paragraph) => (
          <p key={`${article.slug}-${paragraph.slice(0, 48)}`}>{paragraph}</p>
        ))}
      </div>

      <h2 className="article-heading mt-8 text-lg font-medium tracking-tight">{copy.seekTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{copy.seekText}</p>

      <h2 className="article-heading mt-8 text-lg font-medium tracking-tight">{copy.sources}</h2>
      {article.sources.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{copy.noSources}</p>
      ) : (
        <ul className="mt-2 grid gap-2 text-sm">
          {article.sources.map((source) => (
            <li key={source.source_url}>
              <a className="break-words text-plum underline" href={source.source_url}>
                {source.source_title}
              </a>
              {source.publisher ? ` · ${source.publisher}` : ""}
            </li>
          ))}
        </ul>
      )}

      {article.related.length > 0 && (
        <>
          <h2 className="article-heading mt-8 text-lg font-medium tracking-tight">{copy.related}</h2>
          <ul className="mt-2 grid gap-2 text-sm">
            {article.related.map((item) => (
              <li key={item.slug}>
                <Link className="text-plum" href={`/health-library/${item.slug}`}>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-8 text-sm leading-relaxed text-muted">{article.source_check}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {article.disclaimer} {article.clinician_reviewed_rules ? "" : copy.rules}
      </p>
    </article>
  );
}
