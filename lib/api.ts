import { supabase } from "./supabase";

export type Article = {
  id: string;
  title: string;
  subheadline: string;
  category: string;
  categories?: string[];
  seo_title: string;
  seo_description: string;
  seo_keywords?: string;
  content: string;
  author_name: string;
  cover_image: string | null;
  image_alt?: string;
  views: number;
  impressions: number;
  published_at: string;
  updated_at: string;
};

// Generate a clean slug from a title
export function generateSlug(title: string) {
  if (!title) return "";
  return title
    .toLowerCase()
    .replace(/[’‘']/g, "")
    .replace(/[“”"]/g, "")
    .replace(/[–—]/g, "-")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Generate a canonical URL path for an article
export function getArticleUrl(category: string, title: string): string {
  const catSlug = encodeURIComponent((category || "news").toLowerCase().trim());
  const slug = generateSlug(title);
  return `/${catSlug}/${slug}`;
}

// Get the latest articles for the homepage
export async function getLatestArticles(limit = 10): Promise<Article[]> {
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching latest articles:", error);
    return [];
  }

  return data as Article[];
}
