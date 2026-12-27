import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { DEFAULT_CATEGORIES_NAV } from "@/lib/defaultCategories";
import { connectToDatabase } from "@/lib/mongodb";
import {
  CategoryNav,
  NAV_PLACEMENTS,
  type NavPlacement,
} from "@/models/CategoryNav";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function buildSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `cat-${Date.now()}`;
}

function isSafeHref(raw: string): boolean {
  const val = raw.trim();
  return (
    val.startsWith("/") ||
    val.startsWith("#") ||
    val.startsWith("http://") ||
    val.startsWith("https://")
  );
}

function isValidPlacement(val: string): val is NavPlacement {
  return NAV_PLACEMENTS.includes(val as NavPlacement);
}

let seedInFlight: Promise<void> | null = null;
let hasCheckedDuplicates = false;
let hasEnsuredTopNews = false;

async function ensureTopNewsCategoryExists() {
  if (hasEnsuredTopNews) return;

  const existing = await CategoryNav.findOne({
    $or: [
      { slug: "top-news" },
      { name: { $regex: /^(top news|টপ নিউজ)$/i } },
    ],
  })
    .select("_id")
    .lean();

  if (!existing) {
    try {
      await CategoryNav.updateOne(
        { slug: "top-news" },
        {
          $setOnInsert: {
            name: "Top News",
            slug: "top-news",
            href: "/#top",
            navPlacement: "none",
            showInEditor: true,
            order: 0,
            isActive: true,
          },
        },
        { upsert: true }
      );
    } catch {
      // Ignore concurrent upsert duplicate key races
    }
  }

  hasEnsuredTopNews = true;
}

async function removeDuplicateSlugDocs() {
  if (hasCheckedDuplicates) return;

  const docs = await CategoryNav.find(
    {},
    { _id: 1, slug: 1, name: 1, href: 1 }
  )
    .sort({ order: 1, createdAt: 1, _id: 1 })
    .lean();

  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  const duplicateIds: mongoose.Types.ObjectId[] = [];

  for (const doc of docs) {
    const slugKey = (doc.slug || "").trim();
    const nameKey = (doc.name || "").trim();

    if (
      (slugKey && seenSlugs.has(slugKey)) ||
      (nameKey && seenNames.has(nameKey))
    ) {
      duplicateIds.push(doc._id as mongoose.Types.ObjectId);
      continue;
    }

    if (slugKey) seenSlugs.add(slugKey);
    if (nameKey) seenNames.add(nameKey);
  }

  if (duplicateIds.length > 0) {
    await CategoryNav.deleteMany({ _id: { $in: duplicateIds } });
  }

  await CategoryNav.syncIndexes().catch(() => {
    // Ignore index sync errors during transient startup races
  });
  hasCheckedDuplicates = true;
}

async function ensureDefaultCategoriesSeeded() {
  if (!seedInFlight) {
    seedInFlight = (async () => {
      const count = await CategoryNav.estimatedDocumentCount();
      if (count === 0) {
        try {
          await CategoryNav.bulkWrite(
            DEFAULT_CATEGORIES_NAV.map((item) => ({
              updateOne: {
                filter: { slug: item.slug },
                update: { $setOnInsert: item },
                upsert: true,
              },
            })),
            { ordered: false }
          );
        } catch {
          // Ignore concurrent seed duplicate key races
        }
      }
      await removeDuplicateSlugDocs();
      await ensureTopNewsCategoryExists();
    })().finally(() => {
      seedInFlight = null;
    });
  }
  await seedInFlight;
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    await ensureDefaultCategoriesSeeded();

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status")?.trim();
    const authed = await isAdminAuthenticated(request);

    const filter = authed && statusParam === "all" ? {} : { isActive: true };
    const items = await CategoryNav.find(filter)
      .sort({ order: 1, createdAt: 1 })
      .lean();

    if (authed && statusParam === "all") {
      const mainCount = items.filter(
        (i) => i.isActive && i.navPlacement === "main"
      ).length;
      const moreCount = items.filter(
        (i) => i.isActive && i.navPlacement === "more"
      ).length;
      const hiddenCount = items.filter((i) => !i.isActive).length;

      return NextResponse.json(
        {
          count: items.length,
          counts: {
            total: items.length,
            main: mainCount,
            more: moreCount,
            hidden: hiddenCount,
          },
          items,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { count: items.length, items },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ক্যাটাগরি ও নেভবার তালিকা লোড করতে সমস্যা হয়েছে।",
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
    await ensureDefaultCategoriesSeeded();

    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      href?: string;
      navPlacement?: string;
      showInEditor?: boolean;
      isActive?: boolean;
      order?: number;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json(
        { error: "ক্যাটাগরি / মেনুর নাম অবশ্যই দিতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (await CategoryNav.exists({ name })) {
      return NextResponse.json(
        { error: "এই নামের ক্যাটাগরি ইতিমধ্যেই রয়েছে।" },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const baseSlug =
      typeof body.slug === "string" && body.slug.trim()
        ? buildSlug(body.slug)
        : buildSlug(name);

    let slug = baseSlug;
    if (await CategoryNav.exists({ slug })) {
      slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const rawHref = typeof body.href === "string" ? body.href.trim() : "";
    if (rawHref && !isSafeHref(rawHref)) {
      return NextResponse.json(
        { error: "সঠিক লিঙ্ক URL লিখুন (/, #, http:// বা https:// দিয়ে শুরু)।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const href = rawHref || `/category/${encodeURIComponent(slug)}`;

    const placementRaw =
      typeof body.navPlacement === "string" ? body.navPlacement.trim() : "main";
    if (!isValidPlacement(placementRaw)) {
      return NextResponse.json(
        { error: "সঠিক নেভবার অবস্থান নির্বাচন করুন (main, more বা none)।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let order = body.order;
    if (typeof order !== "number" || !Number.isFinite(order)) {
      const last = await CategoryNav.findOne({}, { order: 1 })
        .sort({ order: -1 })
        .lean();
      order = (last?.order ?? 0) + 1;
    }

    const item = await CategoryNav.create({
      name,
      slug,
      href,
      navPlacement: placementRaw,
      showInEditor:
        typeof body.showInEditor === "boolean" ? body.showInEditor : true,
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      order,
    });

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      { item },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "নতুন ক্যাটাগরি যোগ করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as { orderedIds?: string[] };
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json(
        { error: "orderedIds অবশ্যই একটি অ্যারে হতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const validIds = body.orderedIds.filter(
      (id): id is string =>
        typeof id === "string" && mongoose.Types.ObjectId.isValid(id)
    );

    if (validIds.length === 0) {
      return NextResponse.json(
        { ok: true, updated: 0 },
        { headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const ops = validIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(id) },
        update: { $set: { order: index + 1 } },
      },
    }));
    await CategoryNav.bulkWrite(ops);

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      { ok: true, updated: validIds.length },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ক্রম সেভ করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
