import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { submitToIndexNow } from "@/lib/indexnow";

export async function POST(request: Request) {
  try {
    const { url, category } = await request.json();

    // 1. Invalidate caches for homepage, category, sitemaps, and the article itself
    revalidateTag("public-articles", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/(home)", "page");
    revalidatePath("/sitemap.xml");
    revalidatePath("/news-sitemap.xml");
    revalidatePath("/feed.xml");
    if (category) {
      revalidatePath(`/${category}`, "page");
    }
    if (url) {
      revalidatePath(url, "page");
    }

    // 2. Ping IndexNow if a URL is provided
    // IMPORTANT: fetch MUST be awaited here.
    // Vercel terminates the serverless function immediately after NextResponse.json() is returned.
    if (url) {
      await submitToIndexNow(url);
    }

    return NextResponse.json({ success: true, revalidated: true });
  } catch (error) {
    console.error("Publish hook error:", error);
    // Return 200 anyway so we don't break the admin UI if cache invalidation fails
    return NextResponse.json({ success: false, error: "Hook failed" }, { status: 200 });
  }
}
