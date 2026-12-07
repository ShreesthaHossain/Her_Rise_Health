import { Suspense } from "react";
import { ArticleReader, type ArticleDetail } from "@/components/education/article-reader";
import { publicEducation } from "@/lib/education";

type Params = Promise<{ slug: string }>;

// The layout's Suspense does not cover client navigations between articles, so the page needs its own.
export default function ArticlePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-4 py-10 text-sm text-muted">Loading article…</p>}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await publicEducation<ArticleDetail>(`/education/articles/${slug}`);
  if (!article) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
        <h1 className="text-3xl">Article unavailable</h1>
        <p className="mt-3 text-muted">This address is not a published article.</p>
      </section>
    );
  }
  return <ArticleReader key={slug} article={{ ...article, slug: article.slug || slug }} />;
}
