import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { format } from "date-fns";
import type { Metadata } from "next";
import { getArticleBySlug, getArticlesByCategory, getArchive } from "@/lib/archive";
import { generateSlug, getArticleUrl } from "@/lib/api";
import ArticleActionsClient from "@/components/articles/ArticleActionsClient";
import ShareButtons from "@/components/articles/ShareButtons";
import AdSlot from "@/components/ads/AdSlot";

export const revalidate = 300;
const SITE_NAME = "Bharat News Bulletin";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";

export async function generateMetadata(
  { params }: { params: Promise<{ category: string; slug: string }> }
): Promise<Metadata> {
  const { slug, category } = await params;
  const decodedSlug = decodeURIComponent(slug).toLowerCase().trim();
  const article = await getArticleBySlug(decodedSlug, decodeURIComponent(category).toLowerCase());

  if (!article) {
    return { title: "Article Not Found" };
  }

  const categorySlug = encodeURIComponent(article.category.toLowerCase().trim());
  const articleSlug = generateSlug(article.title);
  const articleUrl = `${SITE_URL}/${categorySlug}/${articleSlug}`;

  return {
    title: { absolute: article.seo_title || article.title },
    description: article.seo_description || article.subheadline || "",
    authors: [{ name: article.author_name || SITE_NAME }],
    alternates: { canonical: articleUrl },
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
    openGraph: {
      type: "article",
      url: articleUrl,
      title: article.title,
      description: article.seo_description || article.subheadline || "",
      publishedTime: article.published_at,
      modifiedTime: article.updated_at,
      authors: [article.author_name || SITE_NAME],
      siteName: SITE_NAME,
      images: article.cover_image
        ? [{ url: article.cover_image, alt: article.image_alt || article.title }]
        : ["/og-default.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.seo_description || article.subheadline || "",
      images: article.cover_image ? [article.cover_image] : ["/og-default.png"],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const resolvedParams = await params;
  const decodedSlug = decodeURIComponent(resolvedParams.slug).toLowerCase().trim();

  const article = await getArticleBySlug(decodedSlug, decodeURIComponent(resolvedParams.category).toLowerCase());

  if (!article) {
    notFound();
  }

  // Enforce canonical category: if accessed via another category or with unencoded space, 301/308 redirect
  const expectedCategory = article.category.toLowerCase().trim();
  const categorySlug = encodeURIComponent(expectedCategory);
  const articleSlug = generateSlug(article.title);

  if (decodeURIComponent(resolvedParams.category) !== expectedCategory || resolvedParams.slug !== articleSlug) {
    permanentRedirect(`/${categorySlug}/${articleSlug}`);
  }

  // Fetch related articles
  const categoryArticles = await getArticlesByCategory(article.category, 5);
  const relatedArticles = categoryArticles.filter(a => a.id !== article.id).slice(0, 3);

  const archive = await getArchive();
  const position = archive.findIndex(row => row.id === article.id);
  const neighbors = [archive[position + 1], archive[position - 1]];
  const mostRead = archive.filter(row => row.id !== article.id && row.impressions > 0)
    .sort((a, b) => b.impressions - a.impressions).slice(0, 5);
  const authorPath = article.author_name ? `/author/${encodeURIComponent(article.author_name)}` : "/about";
  const publishedDate = article.published_at ? new Date(article.published_at) : new Date();

  // Combine primary category and extra categories
  const allCategories = Array.from(new Set([
    article.category,
    ...(article.categories || [])
  ])).filter(Boolean);

  const articleUrl = `${SITE_URL}/${categorySlug}/${articleSlug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": article.title,
    "description": article.seo_description || article.subheadline || "",
    "image": article.cover_image ? { "@type": "ImageObject", url: article.cover_image } : undefined,
    "datePublished": new Date(article.published_at).toISOString(),
    "dateModified": new Date(article.updated_at || article.published_at).toISOString(),
    "author": {
      "@type": article.author_name ? "Person" : "Organization",
      "url": SITE_URL + authorPath,
      "name": article.author_name || "BNB Staff"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Bharat News Bulletin",
      "url": SITE_URL,
      "logo": { "@type": "ImageObject", url: SITE_URL + "/bnblogo.webp" }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": articleUrl
    },
    "articleSection": allCategories,
    "keywords": article.seo_keywords ? article.seo_keywords : undefined
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": SITE_URL
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": article.category,
        "item": `${SITE_URL}/${categorySlug}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": article.title,
        "item": articleUrl
      }
    ]
  };

  return (
    <article className="bg-white dark:bg-midnight dark:text-gray-100 min-h-screen transition-colors duration-300">
      {/* Schema.org JSON-LD for Google SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }}
      />

      {/* Top Leaderboard Ad — disabled */}
      {/* <div className="container mx-auto px-4 py-6 max-w-5xl flex justify-center border-b border-gray-100 dark:border-outline">
        <AdSlot slot="leaderboard" />
      </div> */}

      {/* Article Header */}
      <div className="container mx-auto px-4 pt-8 lg:pt-12 max-w-5xl text-left">
        <div className="mb-4">
          <Link href={`/${categorySlug}`} className="text-blue-600 dark:text-mint font-bold text-sm uppercase tracking-wider hover:underline">
            {article.category}
          </Link>
        </div>
        <h1 className="text-[32px] font-bold leading-tight mb-4">
          {article.title}
        </h1>
        {article.subheadline && (
          <p className="text-xl font-semibold italic text-gray-700 dark:text-copy mb-6 leading-relaxed">
            {article.subheadline}
          </p>
        )}
      </div>

      {/* Author Meta (Moved above image) */}
      <div className="container mx-auto px-4 max-w-5xl text-left mb-6">
        <div className="flex flex-wrap items-center justify-between md:justify-start gap-4">
          <div className="flex items-center flex-wrap gap-2">
            <div className="font-bold text-sm text-gray-900 dark:text-copy">By <Link href={authorPath} className="hover:underline">{article.author_name || "Bharat News Bulletin Staff"}</Link></div>
            <span className="text-gray-300 dark:text-gray-700 hidden sm:inline">•</span>
            <div className="text-xs text-gray-500 dark:text-muted">
              Published: {format(publishedDate, "MMM d, yyyy")}
              {article.updated_at && article.updated_at !== article.published_at && (
                <span className="ml-2 border-l border-gray-300 dark:border-outline pl-2">Updated: {format(new Date(article.updated_at), "MMM d, yyyy")}</span>
              )}
            </div>
          </div>
          <ShareButtons title={article.title} />
        </div>
      </div>

      {/* Hero Image */}
      {article.cover_image && (
        <div className="container mx-auto px-4 max-w-5xl mb-12">
          <div className="relative aspect-[16/9] md:aspect-[21/9] w-full bg-gray-100 dark:bg-raised overflow-hidden rounded-lg">
            <Image
              src={article.cover_image}
              alt={article.image_alt || article.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
              priority
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* Article Content & Sidebar Grid */}
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex flex-col lg:flex-row gap-12">

          {/* Main Content */}
          <div className="flex-1 max-w-2xl mx-auto lg:mx-0">


            <div 
              className="prose prose-lg prose-blue dark:prose-invert max-w-none mb-12 [&_h3]:font-bold [&_h3]:text-[22px] [&_h3]:mt-10 [&_h3]:mb-4 [&_h3]:text-gray-900 dark:[&_h3]:text-gray-100 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-600 [&_blockquote]:bg-blue-50/70 dark:[&_blockquote]:bg-blue-900/20 [&_blockquote]:py-3.5 [&_blockquote]:px-5 [&_blockquote]:rounded-r-md [&_blockquote]:font-medium [&_blockquote]:text-gray-900 dark:[&_blockquote]:text-gray-200 [&_blockquote]:my-8 [&_blockquote_p]:m-0 [&_p]:mb-6 [&_p]:text-gray-800 dark:[&_p]:text-gray-300 [&_p]:leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content || "" }}
            />

            {relatedArticles[0] && (
              <p className="my-6 border-l-4 border-blue-600 dark:border-mint dark:text-mint pl-4">
                Read also · <Link className="font-semibold hover:underline" href={getArticleUrl(relatedArticles[0].category, relatedArticles[0].title)}>{relatedArticles[0].title}</Link>
              </p>
            )}
            <nav aria-label="Adjacent stories" className="grid gap-4 sm:grid-cols-2 border-y py-5">
              {neighbors.map((story, i) => story && (
                <Link key={story.id} className="font-semibold hover:underline" href={getArticleUrl(story.category, story.title)}>
                  <span className="block text-xs uppercase text-blue-600 dark:text-mint">{i ? "Next story →" : "← Previous story"}</span>
                  {story.title}
                </Link>
              ))}
            </nav>

            {/* Topic Category Tags Badges for SEO & Navigation */}
            {allCategories.length > 0 && (
              <div className="my-8 pt-4 border-t border-gray-100 dark:border-outline">
                <span className="text-xs font-bold text-gray-400 dark:text-muted uppercase tracking-wider block mb-2.5">Related Topics:</span>
                <div className="flex flex-wrap gap-2">
                  {allCategories.map((cat) => (
                    <Link
                      key={cat}
                      href={`/${encodeURIComponent(cat.toLowerCase().trim())}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-gray-100 dark:bg-raised hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 text-gray-700 dark:text-copy transition-colors"
                    >
                      #{cat}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* In-Article Ad */}
            <div className="my-10 text-center">
              <AdSlot slot="in_article" />
            </div>

            {/* Impressions & Comments Toggle */}
            <ArticleActionsClient key={article.id} articleId={article.id} initialImpressions={article.impressions || 0} />
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-[300px] flex-shrink-0 flex flex-col space-y-10">
            {mostRead.length > 0 && (
              <section className="p-6 dark:bg-panel dark:rounded-xl border border-gray-200 dark:border-outline">
                <h2 className="text-sm uppercase font-bold tracking-wider dark:text-mint">Most Read</h2>
                {mostRead.map(story => (
                  <Link key={story.id} className="block border-b py-3 text-sm font-semibold hover:underline" href={getArticleUrl(story.category, story.title)}>{story.title}</Link>
                ))}
              </section>
            )}
            {/* More from this category */}
            <div className="border border-gray-200 dark:border-outline p-6 bg-[#FAFAFA] dark:bg-panel">
              <h2 className="font-bold uppercase tracking-wider text-sm border-b-2 border-gray-200 dark:border-outline pb-2 mb-6">
                More from {article.category}
              </h2>
              <div className="space-y-4">
                {relatedArticles.length > 1 ? (
                  relatedArticles.slice(1).map((related) => (
                    <Link key={related.id} href={getArticleUrl(related.category, related.title)} className="block group">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-1">
                        {related.title}
                      </h4>
                      <div className="text-[11px] text-gray-400 dark:text-muted font-inter">
                        {format(new Date(related.published_at), "MMM d, yyyy")}
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-gray-400 dark:text-muted">Related articles coming soon.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
