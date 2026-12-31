import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { Article } from "@/models/Article";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

interface ReorderPayload {
  mode?: "homepage" | "category";
  category?: string;
  orderedSlugs?: string[];
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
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
    const body = (await request.json()) as ReorderPayload;
    const mode = body.mode;

    if (mode !== "homepage" && mode !== "category") {
      return NextResponse.json(
        { error: "সঠিক reorder mode ('homepage' বা 'category') দিন।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!Array.isArray(body.orderedSlugs)) {
      return NextResponse.json(
        { error: "orderedSlugs অবশ্যই একটি অ্যারে হতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const seen = new Set<string>();
    const slugs = body.orderedSlugs
      .map((s) => (typeof s === "string" ? safeDecode(s).trim() : ""))
      .filter((s) => {
        if (!s || seen.has(s)) return false;
        seen.add(s);
        return true;
      });

    await connectToDatabase();

    if (mode === "homepage") {
      // Reset previously pinned items that are no longer in the ordered homepage list
      await Article.updateMany(
        {
          $or: [
            { homeOrder: { $exists: true } },
            { section: { $in: ["lead", "featured"] } },
          ],
          ...(slugs.length > 0 ? { slug: { $nin: slugs } } : {}),
        },
        {
          $unset: { homeOrder: 1 },
          $set: { section: "general" },
        }
      );

      if (slugs.length > 0) {
        const ops = slugs.map((slug, index) => ({
          updateOne: {
            filter: { slug },
            update: {
              $set: {
                homeOrder: index + 1,
                section: index === 0 ? "lead" : "featured",
              },
            },
          },
        }));
        await Article.bulkWrite(ops);
      }

      try {
        revalidatePath("/");
      } catch {
        // Ignore outside request context
      }

      return NextResponse.json(
        { ok: true, mode, updated: slugs.length },
        { headers: NO_STORE_HEADERS }
      );
    }

    // Category reorder mode
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    if (!category) {
      return NextResponse.json(
        { error: "বিভাগ (category) নির্বাচন করুন।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await Article.updateMany(
      {
        $or: [{ category }, { categories: category }],
        categoryOrder: { $exists: true },
        ...(slugs.length > 0 ? { slug: { $nin: slugs } } : {}),
      },
      {
        $unset: { categoryOrder: 1 },
      }
    );

    if (slugs.length > 0) {
      const ops = slugs.map((slug, index) => ({
        updateOne: {
          filter: { slug, $or: [{ category }, { categories: category }] },
          update: {
            $set: {
              categoryOrder: index + 1,
            },
          },
        },
      }));
      await Article.bulkWrite(ops);
    }

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      { ok: true, mode, category, updated: slugs.length },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "সংবাদের ক্রম সংরক্ষণ করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
