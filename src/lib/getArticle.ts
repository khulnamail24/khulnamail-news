import { io } from "next/cache";
import { getArticleBySlug, type ArticleDetail } from "@/data/allArticles";
import { connectToDatabase } from "@/lib/mongodb";
import { Article } from "@/models/Article";

function formatBengaliDate(isoOrString: string | undefined, fallbackDate?: Date): string {
  const raw = isoOrString?.trim();
  if (raw) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime()) && raw.includes("T")) {
      try {
        return new Intl.DateTimeFormat("bn-BD", {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "Asia/Dhaka",
        }).format(parsed);
      } catch {
        return raw;
      }
    }
    return raw;
  }

  if (fallbackDate instanceof Date && !Number.isNaN(fallbackDate.getTime())) {
    try {
      return new Intl.DateTimeFormat("bn-BD", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Dhaka",
      }).format(fallbackDate);
    } catch {
      return fallbackDate.toISOString();
    }
  }

  return "সদ্য প্রকাশিত";
}

export async function getLiveOrStaticArticle(
  slug: string
): Promise<ArticleDetail | null> {
  const decodedSlug = (() => {
    try {
      return decodeURIComponent(slug);
    } catch {
      return slug;
    }
  })();

  try {
    await io();
    await connectToDatabase();
    const doc = await Article.findOne({
      slug: decodedSlug,
      isPublished: true,
    }).lean();

    if (doc) {
      return {
        slug: doc.slug,
        secondaryTitle: doc.secondaryTitle || undefined,
        title: doc.title,
        category: doc.category,
        categoryHref: doc.categoryHref || "/#top",
        district: doc.district || undefined,
        image: doc.image,
        imageAlt: doc.imageAlt || doc.title,
        caption: doc.caption || "ছবি: খুলনা মেইল",
        reporter: doc.reporter || "নিজস্ব প্রতিবেদক, খুলনা",
        publishedAt: formatBengaliDate(doc.publishedAt, doc.createdAt),
        paragraphs:
          Array.isArray(doc.paragraphs) && doc.paragraphs.length > 0
            ? doc.paragraphs
            : [doc.title],
        contentHtml: doc.contentHtml || undefined,
        quote: doc.quote || undefined,
        tags:
          Array.isArray(doc.tags) && doc.tags.length > 0
            ? doc.tags
            : [doc.category],
      };
    }
  } catch {
    // Gracefully fall back to static articles if MongoDB is temporarily unreachable
  }

  return getArticleBySlug(decodedSlug) ?? getArticleBySlug(slug) ?? null;
}
