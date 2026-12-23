import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteImageFromImageKit } from "@/lib/imagekit";
import { connectToDatabase } from "@/lib/mongodb";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import { Advertisement } from "@/models/Advertisement";
import { Article } from "@/models/Article";
import { MediaPost, type IMediaPhoto } from "@/models/MediaPost";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

async function safeDeleteUnusedImageKitIds(fileIds: string[]) {
  const uniqueIds = Array.from(new Set(fileIds.filter(Boolean)));
  for (const fileId of uniqueIds) {
    const [inMediaPosts, inArticles, inAds] = await Promise.all([
      MediaPost.exists({
        $or: [{ thumbnailFileId: fileId }, { "photos.fileId": fileId }],
      }),
      Article.exists({ imageFileId: fileId }),
      Advertisement.exists({ imageFileId: fileId }),
    ]);

    if (!inMediaPosts && !inArticles && !inAds) {
      try {
        await deleteImageFromImageKit(fileId);
      } catch {
        // Keep DB deletion successful even if remote file was already removed
      }
    }
  }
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
        { error: "সঠিক ID নয়।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const existing = await MediaPost.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "আইটেমটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};

    if ("title" in body && typeof body.title === "string" && body.title.trim()) {
      $set.title = body.title.trim();
    }

    if ("channelName" in body && typeof body.channelName === "string") {
      const ch = body.channelName.trim();
      $set.channelName = ch || "খুলনা মেইল";
    }

    if ("caption" in body) {
      if (body.caption === null || (typeof body.caption === "string" && !body.caption.trim())) {
        $unset.caption = 1;
      } else if (typeof body.caption === "string") {
        $set.caption = body.caption.trim();
      }
    }

    if ("thumbnail" in body && typeof body.thumbnail === "string" && body.thumbnail.trim()) {
      $set.thumbnail = body.thumbnail.trim();
    }

    if ("thumbnailFileId" in body) {
      if (
        body.thumbnailFileId === null ||
        (typeof body.thumbnailFileId === "string" && !body.thumbnailFileId.trim())
      ) {
        $unset.thumbnailFileId = 1;
      } else if (typeof body.thumbnailFileId === "string") {
        $set.thumbnailFileId = body.thumbnailFileId.trim();
      }
    }

    if ("youtubeUrl" in body) {
      const rawYt = body.youtubeUrl;
      if (rawYt === null || (typeof rawYt === "string" && !rawYt.trim())) {
        $unset.youtubeUrl = 1;
        $unset.youtubeId = 1;
      } else if (typeof rawYt === "string") {
        const extracted = extractYouTubeId(rawYt);
        if (!extracted) {
          return NextResponse.json(
            { error: "সঠিক YouTube ভিডিও বা Shorts লিঙ্ক দিন।" },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        $set.youtubeUrl = rawYt.trim();
        $set.youtubeId = extracted;
        if (!("thumbnail" in $set) && !existing.thumbnail) {
          $set.thumbnail = getYouTubeThumbnailUrl(extracted);
        }
      }
    }

    if ("isFeatured" in body && typeof body.isFeatured === "boolean") {
      $set.isFeatured = body.isFeatured;
    }

    if ("isPublished" in body && typeof body.isPublished === "boolean") {
      $set.isPublished = body.isPublished;
    }

    if ("photos" in body && Array.isArray(body.photos)) {
      const nextPhotos: IMediaPhoto[] = body.photos
        .map((raw) => {
          if (typeof raw !== "object" || raw === null) return null;
          const p = raw as Record<string, unknown>;
          const src = typeof p.src === "string" ? p.src.trim() : "";
          if (!src) return null;
          return {
            src,
            fileId:
              typeof p.fileId === "string" && p.fileId.trim()
                ? p.fileId.trim()
                : undefined,
            caption:
              typeof p.caption === "string" && p.caption.trim()
                ? p.caption.trim()
                : "ছবি: খুলনা মেইল",
            alt:
              typeof p.alt === "string" && p.alt.trim()
                ? p.alt.trim()
                : existing.title,
          };
        })
        .filter((p): p is NonNullable<typeof p> => p !== null);

      if (existing.type === "photo" && nextPhotos.length === 0) {
        return NextResponse.json(
          { error: "ফটো অ্যালবামে কমপক্ষে একটি ছবি থাকতে হবে।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      $set.photos = nextPhotos;
      if (existing.type === "photo" && nextPhotos.length > 0 && !("thumbnail" in $set)) {
        $set.thumbnail = nextPhotos[0].src;
        if (nextPhotos[0].fileId) {
          $set.thumbnailFileId = nextPhotos[0].fileId;
        }
      }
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

    const item = await MediaPost.findByIdAndUpdate(id, updateDoc, {
      new: true,
      runValidators: true,
    }).lean();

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
            : "মিডিয়া পোস্ট আপডেট করতে সমস্যা হয়েছে।",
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
        { error: "সঠিক ID নয়।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const deleted = await MediaPost.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "আইটেমটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const fileIdsToCheck: string[] = [];
    if (deleted.thumbnailFileId) fileIdsToCheck.push(deleted.thumbnailFileId);
    if (Array.isArray(deleted.photos)) {
      for (const p of deleted.photos) {
        if (p.fileId) fileIdsToCheck.push(p.fileId);
      }
    }

    if (fileIdsToCheck.length > 0) {
      await safeDeleteUnusedImageKitIds(fileIdsToCheck);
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
            : "আইটেমটি মুছে ফেলতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
