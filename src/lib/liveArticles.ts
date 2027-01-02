import { io } from "next/cache";
import { normalizeCategories } from "@/lib/adminConstants";
import { connectToDatabase } from "@/lib/mongodb";
import { Article } from "@/models/Article";

export interface LiveArticleSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  categories: string[];
  categoryHref: string;
  district?: string;
  section: string;
  image: string;
  imageAlt: string;
  reporter: string;
  publishedAt: string;
  href: string;
  homeOrder?: number;
  categoryOrder?: number;
}

export { dedupeByHref } from "@/lib/articleDedupe";

export async function getLivePublishedArticles(
  limit = 200
): Promise<LiveArticleSummary[]> {
  try {
    await io();
    await connectToDatabase();

    const docs = await Article.find({ isPublished: true })
      .select("-contentHtml")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return docs.map((doc) => ({
      id: `live-${String(doc._id)}`,
      slug: doc.slug,
      title: doc.title,
      summary:
        Array.isArray(doc.paragraphs) && doc.paragraphs[0]
          ? doc.paragraphs[0]
          : doc.title,
      category: doc.category,
      categories: normalizeCategories(doc.categories, doc.category),
      categoryHref: doc.categoryHref || "/#top",
      district: doc.district || undefined,
      section: doc.section || "general",
      image: doc.image,
      imageAlt: doc.imageAlt || doc.title,
      reporter: doc.reporter || "নিজস্ব প্রতিবেদক, খুলনা",
      publishedAt: doc.publishedAt || "",
      href: `/news/${encodeURIComponent(doc.slug)}`,
      homeOrder:
        typeof doc.homeOrder === "number" ? doc.homeOrder : undefined,
      categoryOrder:
        typeof doc.categoryOrder === "number" ? doc.categoryOrder : undefined,
    }));
  } catch {
    return [];
  }
}
