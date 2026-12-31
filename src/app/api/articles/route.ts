import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { isTopNewsCategory, normalizeCategories } from "@/lib/adminConstants";
import { connectToDatabase } from "@/lib/mongodb";
import {
  extractParagraphsFromHtml,
  sanitizeArticleHtml,
} from "@/lib/sanitizeHtml";
import { Article } from "@/models/Article";

interface ArticleCreatePayload {
  slug?: string;
  secondaryTitle?: string | null;
  title?: string;
  category?: string;
  categories?: string[];
  categoryHref?: string;
  district?: string | null;
  section?: string;
  image?: string;
  imageFileId?: string | null;
  imageAlt?: string;
  caption?: string;
  reporter?: string;
  publishedAt?: string;
  paragraphs?: string[];
  contentHtml?: string;
  quote?: string | null;
  tags?: string[];
  isPublished?: boolean;
}

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const MAX_CONTENT_HTML_BYTES = 1.5 * 1024 * 1024; // 1.5 MB

function buildSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `news-${Date.now()}`;
}

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  const exists = await Article.exists({ slug: baseSlug });
  if (!exists) return baseSlug;

  const suffix = Date.now().toString(36).slice(-4);
  const candidate = `${baseSlug}-${suffix}`;
  const candidateExists = await Article.exists({ slug: candidate });
  if (!candidateExists) return candidate;

  return `${baseSlug}-${Date.now().toString(36)}`;
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim();
    const district = searchParams.get("district")?.trim();
    const section = searchParams.get("section")?.trim();
    const statusParam = searchParams.get("status")?.trim();
    const q = searchParams.get("q")?.trim();
    const fieldsParam = searchParams.get("fields")?.trim();
    const limitParam = Number(searchParams.get("limit") ?? "20");
    const limit = Number.isFinite(limitParam)
      ? Math.max(1, Math.min(250, limitParam))
      : 20;

    const authed = await isAdminAuthenticated(request);
    const filter: Record<string, unknown> = {};

    if (authed && statusParam === "all") {
      // show both published and drafts
    } else if (authed && statusParam === "draft") {
      filter.isPublished = false;
    } else {
      filter.isPublished = true;
    }

    const andClauses: Record<string, unknown>[] = [];

    if (isTopNewsCategory(category)) {
      andClauses.push({
        $or: [
          { category: { $in: ["Top News", "টপ নিউজ"] } },
          { categories: { $in: ["Top News", "টপ নিউজ"] } },
          { section: { $in: ["lead", "featured"] } },
          { homeOrder: { $exists: true, $ne: null } },
        ],
      });
    } else if (category) {
      andClauses.push({
        $or: [{ category }, { categories: category }],
      });
    }
    if (district) filter.district = district;
    if (section) filter.section = section;
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = { $regex: escaped, $options: "i" };
      andClauses.push({
        $or: [
          { title: regex },
          { category: regex },
          { categories: regex },
          { district: regex },
          { tags: regex },
        ],
      });
    }

    if (andClauses.length === 1) {
      Object.assign(filter, andClauses[0]);
    } else if (andClauses.length > 1) {
      filter.$and = andClauses;
    }

    const query = Article.find(filter).sort({ createdAt: -1 }).limit(limit);
    if (fieldsParam === "summary") {
      query.select("-contentHtml -paragraphs");
    }
    const articles = await query.lean();

    if (
      authed &&
      (statusParam === "all" ||
        statusParam === "draft" ||
        statusParam === "published")
    ) {
      const [total, published, draft] = await Promise.all([
        Article.countDocuments({}),
        Article.countDocuments({ isPublished: true }),
        Article.countDocuments({ isPublished: false }),
      ]);
      return NextResponse.json(
        {
          count: articles.length,
          counts: { total, published, draft },
          articles,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { count: articles.length, articles },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "সংবাদ তালিকা আনতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await connectToDatabase();

    const body = (await request.json()) as ArticleCreatePayload;

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const categories = normalizeCategories(body.categories, body.category);
    const category =
      categories.find((c) => !isTopNewsCategory(c)) ?? categories[0] ?? "";
    const image = typeof body.image === "string" ? body.image.trim() : "";

    if (!title || categories.length === 0 || !image) {
      return NextResponse.json(
        { error: "শিরোনাম, বিভাগ এবং ফিচার্ড ইমেজ অবশ্যই দিতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (
      typeof body.contentHtml === "string" &&
      Buffer.byteLength(body.contentHtml, "utf8") > MAX_CONTENT_HTML_BYTES
    ) {
      return NextResponse.json(
        {
          error:
            "সংবাদের লেখার আকার অনেক বড় (১.৫ MB-এর বেশি)। সরাসরি কপি-পেস্ট করা ছবি সরিয়ে Add Media বাটন ব্যবহার করে ImageKit থেকে ছবি যুক্ত করুন।",
        },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const contentHtml =
      typeof body.contentHtml === "string" && body.contentHtml.trim()
        ? sanitizeArticleHtml(body.contentHtml)
        : undefined;

    const providedParagraphs = Array.isArray(body.paragraphs)
      ? body.paragraphs
          .map((p) => (typeof p === "string" ? p.trim() : ""))
          .filter(Boolean)
      : [];

    const paragraphs =
      providedParagraphs.length > 0
        ? providedParagraphs
        : contentHtml
          ? extractParagraphsFromHtml(contentHtml)
          : [];

    if (paragraphs.length === 0 && !contentHtml) {
      return NextResponse.json(
        { error: "কমপক্ষে একটি অনুচ্ছেদ (paragraph) দিতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const baseSlug =
      typeof body.slug === "string" && body.slug.trim()
        ? buildSlug(body.slug)
        : buildSlug(title);
    const slug = await ensureUniqueSlug(baseSlug);

    const secondaryTitle =
      typeof body.secondaryTitle === "string" && body.secondaryTitle.trim()
        ? body.secondaryTitle.trim()
        : undefined;
    const district =
      typeof body.district === "string" && body.district.trim()
        ? body.district.trim()
        : undefined;
    const imageFileId =
      typeof body.imageFileId === "string" && body.imageFileId.trim()
        ? body.imageFileId.trim()
        : undefined;
    const quote =
      typeof body.quote === "string" && body.quote.trim()
        ? body.quote.trim()
        : undefined;
    const tags = Array.isArray(body.tags)
      ? body.tags
          .map((t) => (typeof t === "string" ? t.trim() : ""))
          .filter(Boolean)
      : [category];

    const isTopCat = categories.some((c) => isTopNewsCategory(c));
    let nextSection =
      typeof body.section === "string" && body.section.trim()
        ? body.section.trim()
        : "general";
    if (isTopCat && nextSection !== "lead" && nextSection !== "featured") {
      nextSection = "featured";
    }
    const willBePublished =
      typeof body.isPublished === "boolean" ? body.isPublished : true;

    let homeOrder: number | undefined;
    if (nextSection === "lead" && willBePublished) {
      await Article.updateMany(
        { homeOrder: { $gte: 1 } },
        { $inc: { homeOrder: 1 } }
      );
      await Article.updateMany(
        { section: "lead" },
        { $set: { section: "featured" } }
      );
      homeOrder = 1;
    } else if (nextSection === "featured" && willBePublished) {
      const hasLead = await Article.exists({
        isPublished: true,
        $or: [{ section: "lead" }, { homeOrder: 1 }],
      });
      if (!hasLead) {
        await Article.updateMany(
          { homeOrder: { $gte: 1 } },
          { $inc: { homeOrder: 1 } }
        );
        homeOrder = 1;
      } else {
        await Article.updateMany(
          { homeOrder: { $gte: 2 } },
          { $inc: { homeOrder: 1 } }
        );
        homeOrder = 2;
      }
    }

    const article = await Article.create({
      slug,
      secondaryTitle,
      title,
      category,
      categories,
      categoryHref:
        typeof body.categoryHref === "string" && body.categoryHref.trim()
          ? body.categoryHref.trim()
          : "/#top",
      district,
      section: nextSection,
      homeOrder,
      image,
      imageFileId,
      imageAlt:
        typeof body.imageAlt === "string" && body.imageAlt.trim()
          ? body.imageAlt.trim()
          : title,
      caption:
        typeof body.caption === "string" && body.caption.trim()
          ? body.caption.trim()
          : "ছবি: খুলনা মেইল",
      reporter:
        typeof body.reporter === "string" && body.reporter.trim()
          ? body.reporter.trim()
          : "নিজস্ব প্রতিবেদক, খুলনা",
      publishedAt:
        typeof body.publishedAt === "string" && body.publishedAt.trim()
          ? body.publishedAt.trim()
          : new Date().toISOString(),
      paragraphs,
      contentHtml,
      quote,
      tags: tags.length > 0 ? tags : categories,
      isPublished: willBePublished,
    });

    try {
      revalidatePath("/");
      revalidatePath(`/news/${article.slug}`);
      revalidatePath("/category/[slug]", "page");
    } catch {
      // Ignore revalidation errors outside Next.js request context
    }

    return NextResponse.json(
      { article },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    const isDuplicate =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000;

    if (isDuplicate) {
      return NextResponse.json(
        { error: "এই slug-এর সংবাদটি ইতিমধ্যেই রয়েছে।" },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "সংবাদ সংরক্ষণ করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
