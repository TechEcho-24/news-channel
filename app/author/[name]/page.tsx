import Link from "next/link";
import { notFound } from "next/navigation";
import { getArchive } from "@/lib/archive";
import { getArticleUrl } from "@/lib/api";

type Props = { params: Promise<{ name: string }> };
export const revalidate = 300;

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  return {
    title: `Articles by ${decodeURIComponent(name)}`,
    alternates: { canonical: `/author/${name}` },
  };
}

export default async function Author({ params }: Props) {
  const name = decodeURIComponent((await params).name);
  const articles = (await getArchive()).filter(row => row.author_name === name);
  if (!articles.length) notFound();
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-bold mb-6">Articles by {name}</h1>
      <ul className="divide-y">
        {articles.map(row => (
          <li key={row.id} className="py-4">
            <time className="text-sm" dateTime={row.published_at}>{row.published_at.slice(0, 10)}</time>
            <Link prefetch={false} className="block font-semibold hover:underline" href={getArticleUrl(row.category, row.title)}>{row.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
