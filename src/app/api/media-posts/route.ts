import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import {
  MEDIA_POST_TYPES,
  MediaPost,
  type IMediaPhoto,
  type MediaPostType,
} from "@/models/MediaPost";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function isValidType(value: string): value is MediaPostType {
  return MEDIA_POST_TYPES.includes(value as MediaPostType);
}

interface CreateMediaPostPayload {
  type?: string;
  title?: string;
  channelName?: string;
  thumbnail?: string;
  thumbnailFileId?: string | null;
  caption?: string | null;
  youtubeUrl?: string | null;
  isFeatured?: boolean;
  photos?: Array<{
    src?: string;
    fileId?: string;
    caption?: string;
    alt?: string;
  }>;
  isPublished?: boolean;
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const typeParam = searchParams.get("type")?.trim();
    const statusParam = searchParams.get("status")?.trim();

    const authed = await isAdminAuthenticated(request);
    const filter: Record<string, unknown> = {};

    if (typeParam && isValidType(typeParam)) {
      filter.type = typeParam;
    }

    if (authed && statusParam === "all") {
      // show both published and drafts
    } else if (authed && statusParam === "draft") {
      filter.isPublished = false;
    } else {
      filter.isPublished = true;
    }

    const items = await MediaPost.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    if (authed && (statusParam === "all" || statusParam === "draft" || statusParam === "published")) {
      const [total, shortCount, photoCount, videoCount] = await Promise.all([
        MediaPost.countDocuments({}),
        MediaPost.countDocuments({ type: "short" }),
        MediaPost.countDocuments({ type: "photo" }),
        MediaPost.countDocuments({ type: "video" }),
      ]);
      return NextResponse.json(
        {
          count: items.length,
          counts: {
            total,
            short: shortCount,
            photo: photoCount,
            video: videoCount,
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
            : "মিডিয়া পোস্ট তালিকা লোড করতে সমস্যা হয়েছে।",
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
    const body = (await request.json()) as CreateMediaPostPayload;

    const type = typeof body.type === "string" ? body.type.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!isValidType(type) || !title) {
      return NextResponse.json(
        { error: "সঠিক ধরন (short/photo/video) এবং শিরোনাম অবশ্যই দিতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const channelName =
      typeof body.channelName === "string" && body.channelName.trim()
        ? body.channelName.trim()
        : "খুলনা মেইল";
    const caption =
      typeof body.caption === "string" && body.caption.trim()
        ? body.caption.trim()
        : undefined;
    const isPublished =
      typeof body.isPublished === "boolean" ? body.isPublished : true;
    const isFeatured =
      typeof body.isFeatured === "boolean" ? body.isFeatured : true;

    let thumbnail =
      typeof body.thumbnail === "string" ? body.thumbnail.trim() : "";
    let thumbnailFileId =
      typeof body.thumbnailFileId === "string" && body.thumbnailFileId.trim()
        ? body.thumbnailFileId.trim()
        : undefined;
    let youtubeUrl: string | undefined;
    let youtubeId: string | undefined;
    let photos: IMediaPhoto[] = [];

    if (type === "photo") {
      photos = Array.isArray(body.photos)
        ? body.photos
            .map((p) => {
              const src = typeof p?.src === "string" ? p.src.trim() : "";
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
                    : `${title} — ছবি: খুলনা মেইল`,
                alt:
                  typeof p.alt === "string" && p.alt.trim()
                    ? p.alt.trim()
                    : title,
              };
            })
            .filter((p): p is NonNullable<typeof p> => p !== null)
        : [];

      if (photos.length === 0) {
        return NextResponse.json(
          { error: "ফটো অ্যালবামে কমপক্ষে একটি ছবি আপলোড করুন।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      if (!thumbnail) {
        thumbnail = photos[0].src;
        thumbnailFileId = photos[0].fileId;
      }
    } else {
      const rawYt =
        typeof body.youtubeUrl === "string" ? body.youtubeUrl.trim() : "";
      if (rawYt) {
        const extracted = extractYouTubeId(rawYt);
        if (!extracted) {
          return NextResponse.json(
            { error: "সঠিক YouTube ভিডিও বা Shorts লিঙ্ক দিন।" },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        youtubeId = extracted;
        youtubeUrl = rawYt;
        if (!thumbnail) {
          thumbnail = getYouTubeThumbnailUrl(extracted);
        }
      }

      if (!thumbnail) {
        return NextResponse.json(
          { error: "একটি YouTube লিঙ্ক দিন অথবা থাম্বনেইল ছবি আপলোড করুন।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    const item = await MediaPost.create({
      type,
      title,
      channelName,
      thumbnail,
      thumbnailFileId,
      caption,
      youtubeUrl,
      youtubeId,
      isFeatured,
      photos,
      isPublished,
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
            : "মিডিয়া পোস্ট সংরক্ষণ করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
