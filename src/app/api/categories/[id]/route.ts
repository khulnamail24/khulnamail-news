import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import {
  CategoryNav,
  NAV_PLACEMENTS,
  type NavPlacement,
} from "@/models/CategoryNav";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function buildSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-+|-+$/g, "");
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "সঠিক ক্যাটাগরি ID নয়।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const existing = await CategoryNav.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "ক্যাটাগরিটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const $set: Record<string, unknown> = {};

    if ("name" in body && typeof body.name === "string" && body.name.trim()) {
      const nextName = body.name.trim();
      if (nextName !== existing.name) {
        const nameTaken = await CategoryNav.exists({
          name: nextName,
          _id: { $ne: existing._id },
        });
        if (nameTaken) {
          return NextResponse.json(
            { error: "এই নামের আরেকটি ক্যাটাগরি ইতিমধ্যেই রয়েছে।" },
            { status: 409, headers: NO_STORE_HEADERS }
          );
        }
      }
      $set.name = nextName;
    }

    if ("slug" in body && typeof body.slug === "string" && body.slug.trim()) {
      const nextSlug = buildSlug(body.slug);
      if (nextSlug && nextSlug !== existing.slug) {
        const taken = await CategoryNav.exists({
          slug: nextSlug,
          _id: { $ne: existing._id },
        });
        if (taken) {
          return NextResponse.json(
            { error: "এই slug-এর আরেকটি ক্যাটাগরি ইতিমধ্যেই রয়েছে।" },
            { status: 409, headers: NO_STORE_HEADERS }
          );
        }
        $set.slug = nextSlug;
      }
    }

    if ("href" in body && typeof body.href === "string") {
      const href = body.href.trim();
      if (href) {
        if (!isSafeHref(href)) {
          return NextResponse.json(
            { error: "সঠিক লিঙ্ক URL লিখুন।" },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        $set.href = href;
      }
    }

    if ("navPlacement" in body && typeof body.navPlacement === "string") {
      const placement = body.navPlacement.trim();
      if (!isValidPlacement(placement)) {
        return NextResponse.json(
          { error: "সঠিক নেভবার অবস্থান নির্বাচন করুন।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.navPlacement = placement;
    }

    if ("showInEditor" in body && typeof body.showInEditor === "boolean") {
      $set.showInEditor = body.showInEditor;
    }

    if ("isActive" in body && typeof body.isActive === "boolean") {
      $set.isActive = body.isActive;
    }

    if ("order" in body && typeof body.order === "number" && Number.isFinite(body.order)) {
      $set.order = body.order;
    }

    if (Object.keys($set).length === 0) {
      return NextResponse.json(
        { error: "আপডেট করার মতো কোনো তথ্য দেওয়া হয়নি।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const item = await CategoryNav.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true }
    ).lean();

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json({ item }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ক্যাটাগরি আপডেট করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "সঠিক ক্যাটাগরি ID নয়।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const deleted = await CategoryNav.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "ক্যাটাগরিটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      { deleted: true, id: String(deleted._id) },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ক্যাটাগরি মুছে ফেলতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
