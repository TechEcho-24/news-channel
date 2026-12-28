import Link from "next/link";
import Image from "next/image";
import { Clock, ChevronRight, BarChart2 } from "lucide-react";
import { getArticlesByCategory } from "@/lib/archive";
import { notFound, permanentRedirect } from "next/navigation";
import { getArticleUrl } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import type { Metadata } from "next";

const SITE_NAME = "Bharat News Bulletin (BNB)";

export const revalidate = 300;
type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

function pageNumber(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9]\d{0,5}$/.test(value)) notFound();
  return Number(value);
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const page = pageNumber((await searchParams).page);
  const { category } = await params;
  const decodedCat = decodeURIComponent(category).trim();
  const name = decodedCat.charAt(0).toUpperCase() + decodedCat.slice(1);
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";
  const canonicalUrl = `${SITE_URL}/${encodeURIComponent(decodedCat.toLowerCase())}${page > 1 ? `?page=${page}` : ""}`;
  return {
    title: `${name} News${page > 1 ? ` – Page ${page}` : ""}`,
    description: `Latest ${name} news, stories, and analysis from ${SITE_NAME}. Stay updated with breaking ${name.toLowerCase()} headlines.`,
    openGraph: {
      title: `${name} News | ${SITE_NAME}`,
      description: `Latest ${name} news and analysis.`,
      url: canonicalUrl,
      images: ["/og-default.png"],
    },
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const page = pageNumber((await searchParams).page);
  const resolvedParams = await params;
  const categoryStr = decodeURIComponent(resolvedParams.category).trim();
  const categoryName = categoryStr.charAt(0).toUpperCase() + categoryStr.slice(1);
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";
  const categorySlug = encodeURIComponent(categoryStr.toLowerCase());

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
        "name": categoryName,
        "item": `${SITE_URL}/${categorySlug}`
      }
    ]
  };

  const rows = await getArticlesByCategory(categoryStr);
  const size = 24;
  const articles = rows.slice((page - 1) * size, page * size);
  if (!articles.length && categorySlug === "auto") permanentRedirect("/automobile");
  if (!articles.length) notFound();
  const href = (n: number) => `/${categorySlug}${n > 1 ? `?page=${n}` : ""}`;

  const featuredArticle = articles.length > 0 ? articles[0] : null;
  const listArticles = articles.length > 1 ? articles.slice(1) : [];

  return (
    <div className="bg-[#FAFAFA] dark:bg-midnight min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c") }}
      />
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        
        {/* Breadcrumb Header */}
        <div className="flex items-center space-x-2 text-sm font-medium mb-4 border-b border-gray-200 dark:border-outline pb-4">
          <Link href="/" className="text-gray-400 dark:text-muted hover:text-black dark:hover:text-white transition-colors font-inter">Home</Link>
          <ChevronRight size={14} className="text-gray-300" />
          <span className="text-red-600 dark:text-lilac font-bold uppercase tracking-widest text-xs font-inter">{categoryName}</span>
        </div>

        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-8 uppercase tracking-tight">{categoryName} News</h1>

            {/* Featured Article for Category */}
            {featuredArticle && (
              <div className="mb-12">
                <Link href={getArticleUrl(featuredArticle.category, featuredArticle.title)} className="group block">
                  <div className="relative aspect-[21/9] w-full bg-gray-200 dark:bg-raised mb-5 overflow-hidden rounded-md shadow-xs">
                     {featuredArticle.cover_image ? (
                        <Image src={featuredArticle.cover_image} alt={featuredArticle.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" priority />
                     ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-muted bg-gray-200 dark:bg-raised group-hover:scale-105 transition-transform duration-500">
                          No Image
                        </div>
                     )}
                  </div>
                  <div className="flex items-center gap-3 mb-3 font-inter">
                    <span className="bg-blue-600 dark:bg-violet-700 text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-xs">{featuredArticle.category}</span>
                    <span className="text-gray-400 dark:text-muted text-xs flex items-center gap-1.5">
                      <span className="flex items-center gap-1"><Clock size={12} /> {formatDistanceToNow(new Date(featuredArticle.published_at), { addSuffix: true })}</span>
                      <span className="mx-1">•</span>
                      <span className="flex items-center gap-1"><BarChart2 size={12} /> {featuredArticle.impressions || 0} views</span>
                    </span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-3 group-hover:text-blue-600 dark:group-hover:text-mint transition-colors font-poppins tracking-tight max-w-4xl text-gray-900 dark:text-white">
                    {featuredArticle.title}
                  </h2>
                  <p className="text-base text-gray-600 dark:text-muted mb-4 leading-relaxed line-clamp-2 max-w-3xl">
                    {featuredArticle.subheadline}
                  </p>
                </Link>
              </div>
            )}

            {/* Article Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {listArticles.map((item) => (
                <Link key={item.id} href={getArticleUrl(item.category, item.title)} className="group flex flex-col">
                  <div className="aspect-[16/9] w-full bg-gray-200 dark:bg-raised mb-3.5 relative overflow-hidden rounded-md shadow-xs">
                     {item.cover_image ? (
                        <Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-500" />
                     ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-muted bg-gray-200 dark:bg-raised">No Image</div>
                     )}
                  </div>
                  <h3 className="text-base md:text-lg font-bold leading-snug mb-1.5 group-hover:text-blue-600 dark:group-hover:text-mint transition-colors text-gray-900 dark:text-white tracking-tight font-poppins line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs md:text-sm text-gray-600 dark:text-muted line-clamp-2 mb-3 leading-relaxed flex-1">{item.subheadline}</p>
                  <div className="text-gray-400 dark:text-muted text-[11px] flex items-center gap-1.5 font-inter mt-auto pt-1">
                    <span className="flex items-center gap-1"><Clock size={11} /> {formatDistanceToNow(new Date(item.published_at), { addSuffix: true })}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><BarChart2 size={11} /> {item.impressions || 0} views</span>
                  </div>
                </Link>
              ))}
            </div>
        {rows.length > size && (
          <nav aria-label="Article pages" className="flex justify-center gap-6 mt-10 font-semibold text-blue-700 dark:text-mint">
            {page > 1 && <Link href={href(page - 1)}>← Newer</Link>}
            <span>Page {page} of {Math.ceil(rows.length / size)}</span>
            {page * size < rows.length && <Link href={href(page + 1)}>Older →</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
