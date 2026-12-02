import Link from "next/link";
import { ArticleActions } from "@/components/education/article-actions";
import { publicEducation } from "@/lib/education";

type Article = {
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
  reviewer_name: string | null;
  clinician_reviewed_rules: boolean;
  source_check: string;
  id: string;
};

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await publicEducation<Article>(`/education/articles/${slug}`);
  if (!article) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
        <h1 className="text-3xl">Article unavailable</h1>
        <p className="mt-3 text-muted">This address is not a published article.</p>
      </section>
    );
  }
  return (
    <article className="mx-auto min-w-0 max-w-3xl px-4 py-10 sm:py-16">
      <p className="text-sm text-muted">
        <Link href="/health-library">Library</Link>
        <span> / {article.topic}</span>
      </p>
      <h1 className="editorial mt-4 text-[clamp(2.2rem,4vw,3.4rem)] text-ink">{article.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{article.summary}</p>
      <p className="mt-3 text-xs text-muted">
        {article.language === "bn" ? "বাংলা" : "English"} · {article.reading_minutes} min
        {article.reviewed_at ? ` · ${article.reviewed_at.slice(0, 10)}` : " · no review date is stored"}
      </p>
      <ArticleActions articleId={article.id} otherSlug={article.other_language_slug} />
      <div className="mt-6 grid gap-4 leading-relaxed">
        {article.content.split("\n\n").map((paragraph) => (
          <p key={paragraph.slice(0, 40)}>{paragraph}</p>
        ))}
      </div>
      <h2 className="mt-8 text-lg">When to seek care</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Warning signs depend on the person. This page does not add warning signs that are not in the reviewed article. If you may need urgent help, contact local emergency services. In Bangladesh the national emergency helpline is 999.
      </p>
      <h2 className="mt-8 text-lg">Sources</h2>
      {article.sources.length === 0 ? (
        <p className="mt-2 text-sm text-muted">No source was stored with this article.</p>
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
          <h2 className="mt-8 text-lg">Related</h2>
          <ul className="mt-2 grid gap-2 text-sm">
            {article.related.map((item) => (
              <li key={item.slug}>
                <Link className="text-plum" href={`/health-library/${item.slug}`}>{item.title}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-8 text-sm leading-relaxed text-muted">{article.source_check}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {article.disclaimer} {article.clinician_reviewed_rules ? "" : "These safety rules have not been reviewed by a clinician."}
      </p>
    </article>
  );
}
