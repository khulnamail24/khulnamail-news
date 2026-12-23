import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isValidAdSlot } from "@/lib/adSlots";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteImageFromImageKit } from "@/lib/imagekit";
import { connectToDatabase } from "@/lib/mongodb";
import { Advertisement } from "@/models/Advertisement";
import { Article } from "@/models/Article";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return null;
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
        { error: "সঠিক বিজ্ঞাপন ID নয়।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const existing = await Advertisement.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "বিজ্ঞাপনটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};

    if ("title" in body && typeof body.title === "string" && body.title.trim()) {
      $set.title = body.title.trim();
    }

    if ("slot" in body && typeof body.slot === "string") {
      const slot = body.slot.trim();
      if (!isValidAdSlot(slot)) {
        return NextResponse.json(
          { error: "সঠিক বিজ্ঞাপন পজিশন নির্বাচন করুন।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.slot = slot;
    }

    if ("image" in body && typeof body.image === "string" && body.image.trim()) {
      $set.image = body.image.trim();
    }

    if ("altText" in body && typeof body.altText === "string") {
      const alt = body.altText.trim();
      if (alt) $set.altText = alt;
      else $unset.altText = 1;
    }

    if ("imageFileId" in body) {
      const raw = body.imageFileId;
      if (raw === null || (typeof raw === "string" && !raw.trim())) {
        $unset.imageFileId = 1;
      } else if (typeof raw === "string") {
        $set.imageFileId = raw.trim();
      }
    }

    if ("linkUrl" in body) {
      const raw = body.linkUrl;
      if (raw === null || (typeof raw === "string" && !raw.trim())) {
        $unset.linkUrl = 1;
      } else if (typeof raw === "string") {
        const normalized = normalizeSafeUrl(raw);
        if (!normalized) {
          return NextResponse.json(
            { error: "সঠিক লিঙ্ক URL লিখুন (http://, https:// বা / দিয়ে শুরু)।" },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        $set.linkUrl = normalized;
      }
    }

    if ("isActive" in body && typeof body.isActive === "boolean") {
      $set.isActive = body.isActive;
    }

    if ("order" in body && typeof body.order === "number" && Number.isFinite(body.order)) {
      $set.order = body.order;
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

    const ad = await Advertisement.findByIdAndUpdate(id, updateDoc, {
      new: true,
      runValidators: true,
    }).lean();

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json({ ad }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "বিজ্ঞাপন আপডেট করতে সমস্যা হয়েছে।",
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
        { error: "সঠিক বিজ্ঞাপন ID নয়।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const deleted = await Advertisement.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "বিজ্ঞাপনটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (deleted.imageFileId) {
      const [usedInAds, usedInArticles] = await Promise.all([
        Advertisement.exists({ imageFileId: deleted.imageFileId }),
        Article.exists({ imageFileId: deleted.imageFileId }),
      ]);
      if (!usedInAds && !usedInArticles) {
        try {
          await deleteImageFromImageKit(deleted.imageFileId);
        } catch {
          // Keep deletion successful even if remote asset was already removed
        }
      }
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
            : "বিজ্ঞাপন মুছে ফেলতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
