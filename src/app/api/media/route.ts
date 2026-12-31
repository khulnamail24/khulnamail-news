import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteImageFromImageKit, getImageKitClient } from "@/lib/imagekit";
import { connectToDatabase } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import type { FileObject } from "imagekit/dist/libs/interfaces/FileDetails";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

interface MediaListItem {
  fileId: string;
  name: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  size: number;
  createdAt: string;
}

function mapImageKitFile(item: FileObject): MediaListItem {
  return {
    fileId: item.fileId,
    name: item.name,
    url: item.url,
    thumbnailUrl: item.thumbnail || item.url,
    width: item.width,
    height: item.height,
    size: item.size,
    createdAt: item.createdAt,
  };
}

export async function GET(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit") ?? "60");
    const limit = Number.isFinite(limitParam)
      ? Math.max(1, Math.min(100, limitParam))
      : 60;
    const rawQuery = searchParams.get("q")?.trim() || "";

    const client = getImageKitClient();

    if (!rawQuery) {
      const list = await client.listFiles({
        limit,
        sort: "DESC_CREATED",
        fileType: "image",
      });

      const files = list
        .filter((item): item is FileObject => item.type !== "folder")
        .map(mapImageKitFile);

      return NextResponse.json(
        { count: files.length, files },
        { headers: NO_STORE_HEADERS }
      );
    }

    const safeQ = rawQuery.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const lowerQ = rawQuery.toLowerCase();

    const [ikResult, dbResult] = await Promise.allSettled([
      (async (): Promise<MediaListItem[]> => {
        try {
          const matchedList = await client.listFiles({
            limit,
            sort: "DESC_CREATED",
            fileType: "image",
            searchQuery: `name HAS "${safeQ}"`,
          });
          const direct = matchedList
            .filter((item): item is FileObject => item.type !== "folder")
            .map(mapImageKitFile);
          if (direct.length > 0) return direct;
        } catch {
          // Fall back to in-memory filter below
        }

        const recentList = await client.listFiles({
          limit: 100,
          sort: "DESC_CREATED",
          fileType: "image",
        });
        return recentList
          .filter((item): item is FileObject => item.type !== "folder")
          .filter(
            (item) =>
              item.name.toLowerCase().includes(lowerQ) ||
              item.url.toLowerCase().includes(lowerQ)
          )
          .map(mapImageKitFile);
      })(),
      (async (): Promise<MediaListItem[]> => {
        await connectToDatabase();
        const escaped = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = { $regex: escaped, $options: "i" };
        const docs = await Article.find({
          image: { $exists: true, $ne: "" },
          $or: [
            { title: regex },
            { caption: regex },
            { category: regex },
            { tags: regex },
          ],
        })
          .select("title image imageFileId createdAt")
          .sort({ createdAt: -1 })
          .limit(30)
          .lean();

        return docs
          .filter((doc) => typeof doc.image === "string" && doc.image.trim())
          .map((doc) => ({
            fileId:
              typeof doc.imageFileId === "string" && doc.imageFileId.trim()
                ? doc.imageFileId.trim()
                : `article-${String(doc._id)}`,
            name: doc.title,
            url: doc.image,
            thumbnailUrl: doc.image,
            width: 0,
            height: 0,
            size: 0,
            createdAt:
              doc.createdAt instanceof Date
                ? doc.createdAt.toISOString()
                : new Date().toISOString(),
          }));
      })(),
    ]);

    const seenUrls = new Set<string>();
    const merged: MediaListItem[] = [];

    for (const result of [ikResult, dbResult]) {
      if (result.status !== "fulfilled") continue;
      for (const item of result.value) {
        if (!item.url || seenUrls.has(item.url)) continue;
        seenUrls.add(item.url);
        merged.push(item);
      }
    }

    return NextResponse.json(
      { count: merged.length, files: merged.slice(0, limit) },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "মিডিয়া লাইব্রেরি লোড করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    let fileId = searchParams.get("fileId")?.trim() || "";

    if (!fileId) {
      try {
        const body = (await request.json()) as { fileId?: string };
        if (typeof body.fileId === "string") {
          fileId = body.fileId.trim();
        }
      } catch {
        // Ignore empty body when query param was omitted
      }
    }

    if (!fileId) {
      return NextResponse.json(
        { error: "মুছে ফেলার জন্য ছবির fileId প্রয়োজন।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await deleteImageFromImageKit(fileId);

    return NextResponse.json(
      { deleted: true, fileId },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ImageKit থেকে ছবি মুছে ফেলতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
