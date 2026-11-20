import { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";
import { generateSlug } from "@/lib/api";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Valid categories that actually have articles published
const activeCategories = [
  "latest",
  "india",
  "world",
  "business",
  "economy",
  "technology",
  "startups",
  "markets",
  "sports",
  "entertainment",
  "health",
  "gadgets",
  "automobile",
  "lifestyle",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // 1. Static informational pages (High value for Google trust & indexing)
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/advertise`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    ...activeCategories.map((cat) => ({
      url: `${SITE_URL}/${cat}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
  ];

  // 2. Dynamic article pages
  try {
    const { data: articles } = await supabase
      .from("articles")
      .select("title, category, updated_at, published_at")
      .order("published_at", { ascending: false })
      .limit(1000);

    const articlePages: MetadataRoute.Sitemap = (articles || []).map((article) => {
      const catSlug = encodeURIComponent(article.category.toLowerCase().trim());
      const slug = generateSlug(article.title);
      return {
        url: `${SITE_URL}/${catSlug}/${slug}`,
        lastModified: new Date(article.updated_at || article.published_at || Date.now()),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    });

    return [...staticPages, ...articlePages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return staticPages;
  }
}
