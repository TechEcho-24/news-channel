import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { type Article, getArticleUrl, generateSlug } from "./api";

// Cache only anonymous public data. Never forward a visitor's session.
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init) => fetch(url, { ...init, next: { revalidate: 300, tags: ["public-articles"] } }) },
});

type Summary = Pick<Article, "id" | "title" | "category" | "categories" | "published_at" |
  "updated_at" | "cover_image" | "author_name" | "impressions" | "subheadline">;

export const getArchive = cache(async () => {
  const unique = new Map<string, Summary>();
  const size = 500;
  for (let offset = 0; ; offset += size) {
    const { data, error } = await db.from("articles")
      .select("id,title,category,categories,published_at,updated_at,cover_image,author_name,impressions,subheadline")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("id").range(offset, offset + size - 1);
    if (error) throw error;
    for (const row of data) {
      if (!row.published_at || Date.parse(row.published_at) > Date.now()) continue;
      const path = getArticleUrl(row.category, row.title);
      // A republished headline keeps its existing URL and newest version.
      if (!unique.has(path)) unique.set(path, row);
    }
    if (data.length < size) break;
  }
  return [...unique.values()];
});

export function topics(row: Summary) {
  return [row.category, ...(row.categories || [])].filter(Boolean).map(c => c.trim().toLowerCase());
}

export async function getLatestArticles(limit: number) {
  return (await getArchive()).slice(0, limit);
}

export async function getArticlesByCategory(category: string, limit?: number) {
  const name = category.trim().toLowerCase();
  const rows = await getArchive();
  return rows.filter(row => name === "latest" || topics(row).includes(name)).slice(0, limit);
}

export const getArticleBySlug = cache(async (slug: string, category: string) => {
  const matches = (await getArchive()).filter(row => generateSlug(row.title) === slug);
  const hit = matches.find(row => row.category.trim().toLowerCase() === category) ?? matches[0];
  if (!hit) return null;
  const { data, error } = await db.from("articles").select("*").eq("id", hit.id).maybeSingle();
  if (error) throw error;
  return data as Article | null;
});
