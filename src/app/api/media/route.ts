import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteImageFromImageKit, getImageKitClient } from "@/lib/imagekit";
import type { FileObject } from "imagekit/dist/libs/interfaces/FileDetails";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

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
    const limitParam = Number(searchParams.get("limit") ?? "40");
    const limit = Number.isFinite(limitParam)
      ? Math.max(1, Math.min(100, limitParam))
      : 40;

    const client = getImageKitClient();
    const list = await client.listFiles({
      limit,
      sort: "DESC_CREATED",
      fileType: "image",
    });

    const files = list
      .filter((item): item is FileObject => item.type !== "folder")
      .map((item) => ({
        fileId: item.fileId,
        name: item.name,
        url: item.url,
        thumbnailUrl: item.thumbnail || item.url,
        width: item.width,
        height: item.height,
        size: item.size,
        createdAt: item.createdAt,
      }));

    return NextResponse.json(
      { count: files.length, files },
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
