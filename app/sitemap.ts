import type { MetadataRoute } from "next";
import { getArticleUrl } from "@/lib/api";
import { getArchive, topics } from "@/lib/archive";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArchive();
  const categories = new Set(["latest", ...articles.flatMap(topics)]);
  const authors = new Set(articles.map(row => row.author_name).filter(Boolean));
  return [
    ...["", "about", "contact", "privacy", "terms", "advertise", "media-kit"].map(path => ({ url: `${site}/${path}` })),
    ...Array.from(categories, name => ({ url: `${site}/${encodeURIComponent(name)}` })),
    ...Array.from(authors, name => ({ url: `${site}/author/${encodeURIComponent(name)}` })),
    ...articles.map(row => ({
      url: site + getArticleUrl(row.category, row.title),
      lastModified: new Date(row.updated_at || row.published_at),
      images: row.cover_image ? [row.cover_image] : undefined,
    })),
  ];
}
