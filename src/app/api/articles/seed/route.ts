import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAllStaticArticles } from "@/data/allArticles";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { paragraphsToHtml } from "@/lib/sanitizeHtml";
import { Article } from "@/models/Article";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

const CATEGORY_NORMALIZE: Record<string, { label: string; href: string }> = {
  জাতীয়: { label: "বাংলাদেশ", href: "/#bangladesh" },
  বাংলাদেশ: { label: "বাংলাদেশ", href: "/#bangladesh" },
  খুলনাঞ্চল: { label: "খুলনাঞ্চল", href: "/#khulna" },
  আন্তর্জাতিক: { label: "আন্তর্জাতিক", href: "/#international" },
  স্পোর্টস: { label: "মাঠে ময়দানে", href: "/#sports" },
  "মাঠে ময়দানে": { label: "মাঠে ময়দানে", href: "/#sports" },
  বিনোদন: { label: "বিনোদন", href: "/#entertainment" },
  রাজনীতি: { label: "রাজনীতি", href: "/#politics" },
  অর্থনীতি: { label: "অর্থ ও বানিজ্য", href: "/#economy" },
  "অর্থ ও বানিজ্য": { label: "অর্থ ও বানিজ্য", href: "/#economy" },
  শিক্ষা: { label: "শিক্ষা", href: "/#education" },
  মতামত: { label: "মতামত", href: "/#opinion" },
  "ইসলামী জীবন": { label: "ইসলাম ও জীবন", href: "/#islam" },
  "ইসলাম ও জীবন": { label: "ইসলাম ও জীবন", href: "/#islam" },
  স্বাস্থ্য: { label: "স্বাস্থ্য", href: "/#health" },
  আইটি: { label: "আইটি", href: "/#it" },
  জীবনযাপন: { label: "লাইফ স্টাইল", href: "/#lifestyle" },
  "লাইফ স্টাইল": { label: "লাইফ স্টাইল", href: "/#lifestyle" },
  সাহিত্য: { label: "সাহিত্য", href: "/#literature" },
  "চিত্র বিচিত্র": { label: "চিত্র বিচিত্র", href: "/#chitra-bichitra" },
  "সোশ্যাল মিডিয়া": { label: "সোশ্যাল মিডিয়া", href: "/#social-media" },
};

const FEATURED_GRID_ORDER = [
  "grid-1",
  "grid-2",
  "grid-3",
  "grid-4",
  "grid-5",
  "grid-6",
  "grid-7",
  "grid-8",
  "grid-9",
];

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

    const staticArticles = getAllStaticArticles();
    const existingDocs = await Article.find(
      {},
      { slug: 1, homeOrder: 1, category: 1, categoryOrder: 1 }
    ).lean();

    const existingSlugs = new Set(existingDocs.map((d) => d.slug));
    const takenHomeOrders = new Set(
      existingDocs
        .map((d) => d.homeOrder)
        .filter((v): v is number => typeof v === "number")
    );

    // Track highest existing categoryOrder per category so imported items append nicely
    const categoryCounters = new Map<string, number>();
    for (const doc of existingDocs) {
      if (typeof doc.categoryOrder === "number") {
        const current = categoryCounters.get(doc.category) ?? 0;
        if (doc.categoryOrder > current) {
          categoryCounters.set(doc.category, doc.categoryOrder);
        }
      }
    }

    const toInsert: Array<Record<string, unknown>> = [];
    let skipped = 0;

    for (const item of staticArticles) {
      // Skip duplicate sidebar-only lists so admin stays clean and matches main homepage cards
      if (item.slug.startsWith("latest-") || item.slug.startsWith("popular-")) {
        skipped += 1;
        continue;
      }

      if (existingSlugs.has(item.slug)) {
        skipped += 1;
        continue;
      }

      const normalized = CATEGORY_NORMALIZE[item.category] ?? {
        label: item.category,
        href: item.categoryHref || "/#top",
      };

      const nextCatOrder = (categoryCounters.get(normalized.label) ?? 0) + 1;
      categoryCounters.set(normalized.label, nextCatOrder);

      let homeOrder: number | undefined;
      let section = "general";

      if (item.slug === "lead-1" && !takenHomeOrders.has(1)) {
        homeOrder = 1;
        section = "lead";
        takenHomeOrders.add(1);
      } else {
        const gridIdx = FEATURED_GRID_ORDER.indexOf(item.slug);
        if (gridIdx !== -1) {
          const desiredOrder = gridIdx + 2;
          if (!takenHomeOrders.has(desiredOrder)) {
            homeOrder = desiredOrder;
            section = "featured";
            takenHomeOrders.add(desiredOrder);
          }
        }
      }

      toInsert.push({
        slug: item.slug,
        title: item.title,
        category: normalized.label,
        categoryHref: normalized.href,
        district: item.district || undefined,
        section,
        image: item.image,
        imageAlt: item.imageAlt || item.title,
        caption: item.caption || "ছবি: খুলনা মেইল",
        reporter: item.reporter || "নিজস্ব প্রতিবেদক, খুলনা",
        publishedAt: item.publishedAt || new Date().toISOString(),
        paragraphs: item.paragraphs,
        contentHtml: paragraphsToHtml(item.paragraphs),
        quote: item.quote || undefined,
        tags: item.tags?.length ? item.tags : [normalized.label],
        isPublished: true,
        categoryOrder: nextCatOrder,
        ...(typeof homeOrder === "number" ? { homeOrder } : {}),
      });
    }

    if (toInsert.length > 0) {
      await Article.insertMany(toInsert, { ordered: false });
    }

    const total = await Article.countDocuments({});

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      {
        ok: true,
        inserted: toInsert.length,
        skipped,
        total,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ডেমো সংবাদ ডাটাবেজে আনতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
