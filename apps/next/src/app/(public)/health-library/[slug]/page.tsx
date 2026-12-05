import { ArticleReader, type ArticleDetail } from "@/components/education/article-reader";
import { publicEducation } from "@/lib/education";

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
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
