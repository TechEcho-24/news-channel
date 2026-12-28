import Link from "next/link";
import Image from "next/image";
import { MessageSquare, Clock, ArrowRight, BarChart2 } from "lucide-react";
import { getLatestArticles, getArticlesByCategory } from "@/lib/archive";
import { getArticleUrl } from "@/lib/api";
import SubscriptionPopup from "@/components/layout/SubscriptionPopup";
import { formatDistanceToNow } from "date-fns";
import MarketTrendsClient from "@/components/articles/MarketTrendsClient";
import NewsletterClient from "@/components/articles/NewsletterClient";
import AdSlot from "@/components/ads/AdSlot";
import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";

export const metadata: Metadata = {
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
    canonical: `${SITE_URL}/`,
  },
};

export const revalidate = 300;

export default async function Home() {
  // Fetch real articles from Supabase
  const latestArticles = await getLatestArticles(20);
  
  if (latestArticles.length === 0) {
    return (
      <div className="bg-[#FAFAFA] min-h-[70vh] flex flex-col items-center justify-center p-4">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-4">Welcome to Bharat News Bulletin (BNB)</h1>
        <p className="text-gray-500 dark:text-muted mb-8 max-w-md text-center">There are no articles published yet. Head over to the admin panel to publish your first news story.</p>
        <Link href="/admin/articles/new" className="bg-blue-600 text-white px-6 py-3 font-semibold text-sm hover:bg-blue-700 transition-colors">
          Publish First Article
        </Link>
      </div>
    );
  }

  // Hero Article
  const heroArticle = latestArticles[0];

  // Sidebar Articles (Latest News) - max 5 items
  const sidebarArticles = latestArticles.slice(0, 5); // Take up to 5 latest items

  // Fetch articles for specific categories for the blocks
  const categoryNames = ["business", "technology", "gadgets", "economy", "india", "world", "entertainment", "startups", "lifestyle", "education", "international", "politics", "automobile", "auto", "opinion"];
  const categoryBlocks = await Promise.all(
    categoryNames.map(async (cat) => {
      const limit = cat === "economy" ? 4 : 5;
      const articles = await getArticlesByCategory(cat, limit);
      return { name: cat, articles };
    })
  );

  // New row for Health, Markets, Sports (max 3 each)
  const hmsCategories = ["health", "markets", "sports"];
  const hmsBlocks = await Promise.all(
    hmsCategories.map(async (cat) => {
      const articles = await getArticlesByCategory(cat, 3);
      return { name: cat, articles };
    })
  );

  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";
  const SITE_NAME = "Bharat News Bulletin";
  
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Bharat News Bulletin",
    "alternateName": "BNB",
    "url": "https://bharatnewsbulletin.com/"
  };

  return (
    <div className="bg-white dark:bg-midnight dark:bg-[radial-gradient(ellipse_at_top_left,#202450,transparent_55%)] dark:bg-size-[100%_680px] dark:bg-no-repeat transition-colors duration-300">
      <SubscriptionPopup />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <h1 className="sr-only">
        Bharat News Bulletin (BNB) - Latest India and World News
      </h1>
      {/* HOMEPAGE HERO TOP AD BANNER */}
      <div className="container mx-auto px-4 pt-6">
        <AdSlot slot="homepage_hero" />
      </div>

      {/* SECTION — HERO NEWS */}
      <section className="container mx-auto px-4 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Lead Story & Secondary Stories */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Link href={getArticleUrl(heroArticle.category, heroArticle.title)} className="group block rounded-md shadow-sm border border-gray-100 dark:border-outline md:border-none md:shadow-md bg-white dark:bg-panel md:bg-gray-900 overflow-hidden md:relative md:aspect-[4/3] lg:aspect-[16/9]">
              
              {/* Image Container for Mobile (relative aspect) vs Desktop (absolute inset) */}
              <div className="relative aspect-[16/9] w-full md:absolute md:inset-0 overflow-hidden">
                {heroArticle.cover_image ? (
                  <Image src={heroArticle.cover_image} alt={heroArticle.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 66vw" className="object-cover group-hover:scale-105 transition-transform duration-700" priority />
                ) : (
                  <div className="absolute inset-0 bg-gray-100 dark:bg-raised md:bg-gray-800 flex items-center justify-center text-gray-400 dark:text-muted md:text-gray-500 group-hover:scale-105 transition-transform duration-700">
                    No Image Available
                  </div>
                )}
              </div>

              {/* Text Container: Below image on mobile, Overlaid on Desktop */}
              <div className="flex flex-col p-4 md:absolute md:inset-0 md:bg-gradient-to-t md:from-[#111111] md:via-[#111111]/40 md:to-transparent justify-end md:p-8">
                <div className="flex items-center space-x-3 mb-2 md:mb-3">
                  <span className="bg-[#472066] dark:bg-violet-700 text-white text-[10px] md:text-xs font-bold uppercase tracking-wider px-2 py-0.5 md:px-2.5 md:py-1 rounded-sm font-inter">
                    {heroArticle.category}
                  </span>
                </div>
                <h2 className="text-xl md:text-3xl lg:text-4xl font-black text-gray-900 dark:text-gray-100 md:text-white dark:md:text-white leading-snug md:leading-tight mb-2 md:mb-3 group-hover:text-[#472066] dark:group-hover:text-mint md:group-hover:text-[#febf2c] transition-colors font-sans tracking-tight">
                  {heroArticle.title}
                </h2>
                <p className="text-gray-600 dark:text-muted md:text-gray-200 dark:md:text-gray-200 text-sm md:text-base leading-relaxed mb-3 md:mb-4 max-w-3xl line-clamp-2 md:line-clamp-3">
                  {heroArticle.subheadline}
                </p>
                <div className="flex items-center text-gray-500 dark:text-muted md:text-gray-300 dark:md:text-gray-300 text-[11px] md:text-xs gap-2 font-inter">
                  <span className="text-gray-800 dark:text-copy md:text-white dark:md:text-white font-semibold">By {heroArticle.author_name || "BNB Staff"}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} className="md:w-3 md:h-3" />
                    {formatDistanceToNow(new Date(heroArticle.published_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </Link>

            {/* Bottom 3 Articles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {latestArticles.slice(1, 4).map((item) => (
                <Link key={item.id} href={getArticleUrl(item.category, item.title)} className="group flex flex-col">
                  <div className="relative aspect-[16/10] w-full bg-gray-100 dark:bg-raised overflow-hidden rounded-md shadow-sm mb-3">
                    {item.cover_image ? (
                      <Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 dark:text-muted">No Image</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[#472066] dark:text-mint font-bold text-[10px] uppercase tracking-wider font-inter">{item.category}</span>
                    <span className="text-gray-400 dark:text-muted text-[10px] flex items-center gap-1">
                      <Clock size={10} />
                      {formatDistanceToNow(new Date(item.published_at), { addSuffix: true })}
                    </span>
                  </div>
                  <h3 className="text-sm md:text-base font-bold leading-snug group-hover:text-[#472066] dark:group-hover:text-mint transition-colors text-gray-900 dark:text-gray-100 line-clamp-3">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="flex flex-col space-y-5">
            {/* Secondary Stories - Latest News */}
            <div>
              <h3 className="font-black uppercase tracking-widest text-xs border-b-2 border-gray-200 dark:border-teal-400/40 pb-2 mb-3 font-inter text-gray-900 dark:text-gray-100">Latest News</h3>
              
              <div className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800">
                {sidebarArticles.length > 0 ? sidebarArticles.map((news: any, idx: number) => {
                  return (
                    <Link key={idx} href={getArticleUrl(news.category, news.title)} className="flex gap-3 group py-3 first:pt-0 items-start">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[#472066] dark:text-mint font-bold text-[10px] capitalize tracking-wider font-inter">{news.category}</span>
                          <span className="text-gray-300 dark:text-gray-700 text-[10px]">•</span>
                          <span className="text-gray-400 dark:text-muted text-[10px] flex items-center gap-1">
                            <Clock size={10} />
                            {formatDistanceToNow(new Date(news.published_at), { addSuffix: true })}
                          </span>
                        </div>
                        <h4 className="text-[13px] sm:text-sm font-bold leading-snug group-hover:text-[#472066] dark:group-hover:text-mint transition-colors text-blue-950 dark:text-copy line-clamp-2">
                          {news.title}
                        </h4>
                        {news.subheadline && (
                          <p className="text-xs text-gray-500 dark:text-muted line-clamp-2 mt-1">{news.subheadline}</p>
                        )}
                      </div>
                      <div className="w-20 h-16 bg-gray-100 dark:bg-raised flex-shrink-0 relative overflow-hidden rounded shadow-sm mt-1">
                        {news.cover_image ? (
                           <Image src={news.cover_image} alt={news.title} fill sizes="80px" className="object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                           <div className="absolute inset-0 flex items-center justify-center text-[8px] text-gray-400 dark:text-muted">No img</div>
                        )}
                      </div>
                    </Link>
                  );
                }) : (
                  <p className="text-sm text-gray-400 dark:text-muted italic py-3">No breaking news in the last 12 hours.</p>
                )}
              </div>
              <Link href="/latest" className="block w-full text-center bg-gray-50 dark:bg-panel text-[#472066] dark:text-lilac font-bold text-xs uppercase tracking-wider py-3 mt-4 hover:bg-gray-100 dark:hover:bg-raised transition-colors">
                View All News &rarr;
              </Link>
            </div>

            {/* Sidebar Ad */}
            <AdSlot slot="sidebar" className="my-2" />
          </div>
        </div>
      </section>

      {/* SECTION — CATEGORY BLOCKS */}
      <section className="bg-white dark:bg-midnight py-14 border-t border-gray-100 dark:border-outline transition-colors duration-300">
        <div className="container mx-auto px-4">
          
          {(() => {
            const visibleBlocks = categoryBlocks.filter(b => b.articles.length > 0);
            return visibleBlocks.map((block, idx) => {
              const layoutStyle = idx % 2;
              const featuredArticle = block.articles[0];
              const listArticles = block.articles.slice(1, 5);

              return (
                <div key={idx}>
                  {/* Category banner ad — disabled */}

              <div className="mb-16 last:mb-0 pt-2">
                <div className="flex justify-between items-end mb-6 border-b-2 border-gray-200 dark:border-teal-400/40 pb-2">
                  <h2 className="text-lg font-black capitalize tracking-widest text-[#472066] dark:text-lilac font-inter uppercase">{block.name}</h2>
                  <Link href={`/${block.name.toLowerCase()}`} className="text-xs font-bold flex items-center text-gray-400 dark:text-muted hover:text-[#472066] dark:hover:text-mint transition-colors uppercase tracking-wider">
                    More <ArrowRight size={13} className="ml-1" />
                  </Link>
                </div>

              {/* Layout 4-Card Grid for Economy */}
              {block.name === "economy" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {block.articles.slice(0, 4).map((item) => (
                    <div key={item.id} className="group bg-white dark:bg-panel border border-gray-200/80 dark:border-outline rounded-lg overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                      <div>
                        <Link href={getArticleUrl(item.category, item.title)} className="block aspect-[16/10] w-full relative bg-gray-100 dark:bg-raised overflow-hidden">
                          {item.cover_image ? (
                            <Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-300" />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 dark:text-muted">No Image</div>
                          )}
                        </Link>
                        <div className="p-4">
                          <div className="text-gray-400 dark:text-muted text-[11px] flex items-center gap-1.5 font-inter mb-2">
                            <Clock size={11} /> {formatDistanceToNow(new Date(item.published_at), { addSuffix: true })}
                          </div>
                          <Link href={getArticleUrl(item.category, item.title)}>
                            <h4 className="text-base font-bold leading-snug group-hover:text-[#472066] dark:group-hover:text-mint transition-colors mb-2 text-gray-900 dark:text-gray-100 line-clamp-2">
                              {item.title}
                            </h4>
                          </Link>
                          {item.subheadline && (
                            <p className="text-gray-500 dark:text-muted text-xs leading-relaxed line-clamp-2 mb-3">
                              {item.subheadline}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="px-4 pb-3 pt-2 text-gray-400 dark:text-muted text-[11px] flex items-center justify-between font-inter border-t border-gray-100 dark:border-outline bg-gray-50/50 dark:bg-raised/50">
                        <span className="flex items-center gap-1"><BarChart2 size={11} /> {item.impressions || 0} views</span>
                        <span className="text-[#472066] dark:text-lilac font-semibold group-hover:underline text-[11px]">Read Story &rarr;</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* Layout 0: Large Left, List Right */}
                  {layoutStyle === 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                      <div className="lg:col-span-2 group">
                        <Link href={getArticleUrl(featuredArticle.category, featuredArticle.title)} className="block aspect-[16/9] w-full bg-gray-100 dark:bg-raised mb-4 relative overflow-hidden rounded-md shadow-sm">
                           {featuredArticle.cover_image ? (
                              <Image src={featuredArticle.cover_image} alt={featuredArticle.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-500" />
                           ) : (
                              <div className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-muted bg-gray-200 dark:bg-raised">No Image</div>
                           )}
                        </Link>
                        <Link href={getArticleUrl(featuredArticle.category, featuredArticle.title)}>
                          <h3 className="text-2xl font-black leading-snug mb-2 group-hover:text-[#472066] dark:group-hover:text-mint transition-colors tracking-tight text-gray-900 dark:text-gray-100 font-sans">
                            {featuredArticle.title}
                          </h3>
                        </Link>
                        <p className="text-gray-600 dark:text-muted text-sm leading-relaxed line-clamp-2 mb-3">
                          {featuredArticle.subheadline}
                        </p>
                        <div className="text-gray-400 dark:text-muted text-xs flex items-center gap-2 font-inter">
                          <span className="flex items-center gap-1"><Clock size={12} /> {formatDistanceToNow(new Date(featuredArticle.published_at), { addSuffix: true })}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><BarChart2 size={12} /> {featuredArticle.impressions || 0} views</span>
                        </div>
                      </div>
                      <div className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800">
                        {listArticles.map((item) => (
                          <Link key={item.id} href={getArticleUrl(item.category, item.title)} className="flex space-x-3.5 group py-4 first:pt-0 last:pb-0 items-start">
                            <div className="w-24 h-20 sm:w-28 sm:h-20 bg-gray-100 dark:bg-raised flex-shrink-0 relative overflow-hidden rounded-md shadow-xs">
                              {item.cover_image ? (
                                 <Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-300" />
                              ) : (
                                 <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400 dark:text-muted">No img</div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm md:text-[15px] font-bold leading-snug group-hover:text-[#472066] dark:group-hover:text-mint transition-colors mb-1 text-gray-900 dark:text-gray-100 line-clamp-2">
                                {item.title}
                              </h4>
                              {item.subheadline && (
                                <p className="text-gray-500 dark:text-muted text-xs leading-relaxed line-clamp-2 mb-1.5">
                                  {item.subheadline}
                                </p>
                              )}
                              <div className="text-gray-400 dark:text-muted text-[11px] flex items-center gap-1.5 font-inter">
                                <span className="flex items-center gap-1"><Clock size={10} /> {formatDistanceToNow(new Date(item.published_at), { addSuffix: true })}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><BarChart2 size={10} /> {item.impressions || 0}</span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Layout 1: List Left, Large Right */}
                  {layoutStyle === 1 && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                      <div className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800 order-2 lg:order-1">
                        {listArticles.map((item) => (
                          <Link key={item.id} href={getArticleUrl(item.category, item.title)} className="flex space-x-3.5 group py-4 first:pt-0 last:pb-0 items-start">
                            <div className="w-24 h-20 sm:w-28 sm:h-20 bg-gray-100 dark:bg-raised flex-shrink-0 relative overflow-hidden rounded-md shadow-xs">
                              {item.cover_image ? (
                                 <Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-300" />
                              ) : (
                                 <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400 dark:text-muted">No img</div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm md:text-[15px] font-bold leading-snug group-hover:text-[#472066] dark:group-hover:text-mint transition-colors mb-1 text-gray-900 dark:text-gray-100 line-clamp-2">
                                {item.title}
                              </h4>
                              {item.subheadline && (
                                <p className="text-gray-500 dark:text-muted text-xs leading-relaxed line-clamp-2 mb-1.5">
                                  {item.subheadline}
                                </p>
                              )}
                              <div className="text-gray-400 dark:text-muted text-[11px] flex items-center gap-1.5 font-inter">
                                <span className="flex items-center gap-1"><Clock size={10} /> {formatDistanceToNow(new Date(item.published_at), { addSuffix: true })}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><BarChart2 size={10} /> {item.impressions || 0}</span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="lg:col-span-2 group order-1 lg:order-2">
                        <Link href={getArticleUrl(featuredArticle.category, featuredArticle.title)} className="block aspect-[16/9] w-full bg-gray-100 dark:bg-raised mb-4 relative overflow-hidden rounded-md shadow-sm">
                           {featuredArticle.cover_image ? (
                              <Image src={featuredArticle.cover_image} alt={featuredArticle.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-500" />
                           ) : (
                              <div className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-muted bg-gray-200 dark:bg-raised">No Image</div>
                           )}
                        </Link>
                        <Link href={getArticleUrl(featuredArticle.category, featuredArticle.title)}>
                          <h3 className="text-2xl font-black leading-snug mb-2 group-hover:text-[#472066] dark:group-hover:text-mint transition-colors tracking-tight text-gray-900 dark:text-gray-100 font-sans">
                            {featuredArticle.title}
                          </h3>
                        </Link>
                        <p className="text-gray-600 dark:text-muted text-sm leading-relaxed line-clamp-2 mb-3">
                          {featuredArticle.subheadline}
                        </p>
                        <div className="text-gray-400 dark:text-muted text-xs flex items-center gap-2 font-inter">
                          <span className="flex items-center gap-1"><Clock size={12} /> {formatDistanceToNow(new Date(featuredArticle.published_at), { addSuffix: true })}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><BarChart2 size={12} /> {featuredArticle.impressions || 0} views</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
              </div>
            </div>
          );
        });
      })()}
        </div>
      </section>

      {/* SECTION — HEALTH / MARKETS / SPORTS ROW */}
      <section className="bg-white dark:bg-panel py-12 border-t border-gray-100 dark:border-outline transition-colors duration-300">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hmsBlocks.map((block) => (
              <div key={block.name} className="space-y-4">
                <h2 className="text-lg font-bold capitalize text-gray-900 dark:text-gray-100 font-inter">{block.name}</h2>
                <div className="grid gap-4">
                  {block.articles.map((item) => (
                    <Link key={item.id} href={getArticleUrl(item.category, item.title)} className="block group">
                      <div className="relative aspect-[16/9] w-full bg-gray-100 dark:bg-raised overflow-hidden rounded-md shadow-sm mb-2">
                        {item.cover_image ? (
                          <Image src={item.cover_image} alt={item.title} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" quality={75} className="object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 dark:text-muted">No Image</div>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-gray-900 dark:text-gray-100 line-clamp-2 group-hover:text-[#472066] dark:group-hover:text-mint transition-colors">
                        {item.title}
                      </h4>
                      {item.subheadline && (
                        <p className="text-sm text-gray-500 dark:text-muted line-clamp-2">{item.subheadline}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8 — NEWSLETTER / SUBSCRIBE */}
      <section className="bg-white dark:bg-midnight py-20 px-4 flex justify-center transition-colors duration-300">
        <NewsletterClient />
      </section>
    </div>
  );
}
