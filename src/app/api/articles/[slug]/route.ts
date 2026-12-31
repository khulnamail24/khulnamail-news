import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { isTopNewsCategory, normalizeCategories } from "@/lib/adminConstants";
import { deleteImageFromImageKit } from "@/lib/imagekit";
import { connectToDatabase } from "@/lib/mongodb";
import {
  extractParagraphsFromHtml,
  sanitizeArticleHtml,
} from "@/lib/sanitizeHtml";
import { Article } from "@/models/Article";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

const REQUIRED_STRING_FIELDS = [
  "title",
  "category",
  "categoryHref",
  "section",
  "image",
  "imageAlt",
  "caption",
  "reporter",
  "publishedAt",
] as const;

const OPTIONAL_STRING_FIELDS = [
  "secondaryTitle",
  "district",
  "quote",
  "imageFileId",
] as const;

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function buildSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildLookupFilter(rawSlug: string): Record<string, unknown> {
  const decoded = safeDecode(rawSlug);
  const candidates: Array<Record<string, unknown>> = [
    { slug: decoded },
    ...(decoded !== rawSlug ? [{ slug: rawSlug }] : []),
  ];

  if (mongoose.Types.ObjectId.isValid(decoded)) {
    candidates.push({ _id: new mongoose.Types.ObjectId(decoded) });
  }

  return candidates.length === 1 ? candidates[0] : { $or: candidates };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    await connectToDatabase();

    const article = await Article.findOne(buildLookupFilter(slug)).lean();
    if (!article) {
      return NextResponse.json(
        { error: "সংবাদটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (!article.isPublished) {
      const authed = await isAdminAuthenticated(request);
      if (!authed) {
        return NextResponse.json(
          { error: "সংবাদটি পাওয়া যায়নি।" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
    }

    return NextResponse.json({ article }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "সংবাদ লোড করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { slug } = await context.params;
    await connectToDatabase();

    const existing = await Article.findOne(buildLookupFilter(slug)).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "সংবাদটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};

    for (const field of REQUIRED_STRING_FIELDS) {
      if (field in body && typeof body[field] === "string") {
        const val = (body[field] as string).trim();
        if (val) {
          $set[field] = val;
        }
      }
    }

    for (const field of OPTIONAL_STRING_FIELDS) {
      if (!(field in body)) continue;
      const raw = body[field];
      if (raw === null || (typeof raw === "string" && !raw.trim())) {
        $unset[field] = 1;
      } else if (typeof raw === "string") {
        $set[field] = raw.trim();
      }
    }

    if ("slug" in body && typeof body.slug === "string" && body.slug.trim()) {
      const nextSlug = buildSlug(body.slug);
      if (nextSlug && nextSlug !== existing.slug) {
        const taken = await Article.exists({
          slug: nextSlug,
          _id: { $ne: existing._id },
        });
        if (taken) {
          return NextResponse.json(
            { error: "এই slug-এর আরেকটি সংবাদ ইতিমধ্যেই রয়েছে।" },
            { status: 409, headers: NO_STORE_HEADERS }
          );
        }
        $set.slug = nextSlug;
      }
    }

    if ("contentHtml" in body) {
      if (body.contentHtml === null || (typeof body.contentHtml === "string" && !body.contentHtml.trim())) {
        $unset.contentHtml = 1;
      } else if (typeof body.contentHtml === "string") {
        const sanitized = sanitizeArticleHtml(body.contentHtml);
        if (sanitized) {
          $set.contentHtml = sanitized;
          if (!("paragraphs" in body)) {
            const derived = extractParagraphsFromHtml(sanitized);
            if (derived.length > 0) {
              $set.paragraphs = derived;
            }
          }
        }
      }
    }

    if ("paragraphs" in body) {
      if (!Array.isArray(body.paragraphs)) {
        return NextResponse.json(
          { error: "অনুচ্ছেদ তালিকা সঠিক নয়।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const cleanedParagraphs = body.paragraphs
        .map((p) => (typeof p === "string" ? p.trim() : ""))
        .filter(Boolean);
      if (cleanedParagraphs.length === 0) {
        return NextResponse.json(
          { error: "কমপক্ষে একটি অনুচ্ছেদ (paragraph) থাকতে হবে।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.paragraphs = cleanedParagraphs;
    }

    if ("tags" in body && Array.isArray(body.tags)) {
      const cleanedTags = body.tags
        .map((t) => (typeof t === "string" ? t.trim() : ""))
        .filter(Boolean);
      $set.tags = cleanedTags;
    }

    if ("isPublished" in body && typeof body.isPublished === "boolean") {
      $set.isPublished = body.isPublished;
    }

    if ("homeOrder" in body) {
      if (body.homeOrder === null) {
        $unset.homeOrder = 1;
      } else if (
        typeof body.homeOrder === "number" &&
        Number.isFinite(body.homeOrder)
      ) {
        $set.homeOrder = body.homeOrder;
      }
    }

    if ("categories" in body && Array.isArray(body.categories)) {
      const cleanedCategories = normalizeCategories(
        body.categories as string[],
        null
      );
      if (cleanedCategories.length === 0) {
        return NextResponse.json(
          { error: "কমপক্ষে একটি বিভাগ (category) নির্বাচন করুন।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.categories = cleanedCategories;
      if (
        typeof $set.category !== "string" ||
        !cleanedCategories.includes($set.category)
      ) {
        $set.category =
          cleanedCategories.find((c) => !isTopNewsCategory(c)) ??
          cleanedCategories[0];
      }
    }

    const nextCategory =
      typeof $set.category === "string" ? $set.category : existing.category;
    const nextCategories = normalizeCategories(
      (Array.isArray($set.categories)
        ? ($set.categories as string[])
        : existing.categories) ?? [],
      nextCategory
    );
    const hasTopNews = nextCategories.some((c) => isTopNewsCategory(c));
    let nextSection =
      typeof $set.section === "string" ? $set.section : existing.section;
    if (
      hasTopNews &&
      nextSection !== "lead" &&
      nextSection !== "featured"
    ) {
      nextSection = "featured";
      $set.section = "featured";
    }
    const sectionChanged = nextSection !== existing.section;
    const willBePublished =
      typeof $set.isPublished === "boolean"
        ? $set.isPublished
        : existing.isPublished;

    if (
      nextSection === "lead" &&
      willBePublished &&
      (sectionChanged || existing.homeOrder !== 1)
    ) {
      await Article.updateMany(
        { _id: { $ne: existing._id }, homeOrder: { $gte: 1 } },
        { $inc: { homeOrder: 1 } }
      );
      await Article.updateMany(
        { _id: { $ne: existing._id }, section: "lead" },
        { $set: { section: "featured" } }
      );
      $set.homeOrder = 1;
      delete $unset.homeOrder;
    } else if (
      nextSection === "featured" &&
      willBePublished &&
      typeof existing.homeOrder !== "number" &&
      typeof $set.homeOrder !== "number"
    ) {
      await Article.updateMany(
        { _id: { $ne: existing._id }, homeOrder: { $gte: 2 } },
        { $inc: { homeOrder: 1 } }
      );
      $set.homeOrder = 2;
      delete $unset.homeOrder;
    } else if (
      sectionChanged &&
      nextSection !== "lead" &&
      nextSection !== "featured" &&
      !hasTopNews &&
      typeof $set.homeOrder !== "number"
    ) {
      $unset.homeOrder = 1;
    }

    const updateDoc: Record<string, unknown> = {};
    if (Object.keys($set).length > 0) updateDoc.$set = $set;
    if (Object.keys($unset).length > 0) updateDoc.$unset = $unset;

    if (Object.keys(updateDoc).length === 0) {
      return NextResponse.json(
        { error: "আপডেট করার মতো কোনো তথ্য দেওয়া হয়নি।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const article = await Article.findByIdAndUpdate(existing._id, updateDoc, {
      new: true,
      runValidators: true,
    }).lean();

    try {
      revalidatePath("/");
      revalidatePath(`/news/${existing.slug}`);
      if (article?.slug && article.slug !== existing.slug) {
        revalidatePath(`/news/${article.slug}`);
      }
      revalidatePath("/category/[slug]", "page");
    } catch {
      // Ignore revalidation errors outside Next.js request context
    }

    return NextResponse.json({ article }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "সংবাদ আপডেট করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { slug } = await context.params;
    await connectToDatabase();

    const deleted = await Article.findOneAndDelete(buildLookupFilter(slug)).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "সংবাদটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // Only delete the ImageKit file when no other article still references it
    if (deleted.imageFileId) {
      const stillUsed = await Article.exists({
        imageFileId: deleted.imageFileId,
      });
      if (!stillUsed) {
        try {
          await deleteImageFromImageKit(deleted.imageFileId);
        } catch {
          // Keep article deletion successful even if remote asset was already removed
        }
      }
    }

    try {
      revalidatePath("/");
      revalidatePath(`/news/${deleted.slug}`);
      revalidatePath("/category/[slug]", "page");
    } catch {
      // Ignore revalidation errors outside Next.js request context
    }

    return NextResponse.json(
      { deleted: true, slug: deleted.slug },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "সংবাদ মুছে ফেলতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
