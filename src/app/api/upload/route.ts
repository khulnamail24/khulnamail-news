import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { uploadImageToImageKit } from "@/lib/imagekit";

export const maxDuration = 30;

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");
    const folderEntry = formData.get("folder");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে একটি ছবি ফাইল (file) পাঠান।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!fileEntry.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "শুধুমাত্র ইমেজ ফাইল আপলোড করা যাবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (fileEntry.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "ছবির সাইজ ১০ মেগাবাইটের কম হতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const folder =
      typeof folderEntry === "string" && folderEntry.trim().startsWith("/")
        ? folderEntry.trim()
        : "/khulnamail/news";

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const safeFileName = fileEntry.name
      ? fileEntry.name.replace(/[^a-zA-Z0-9._-]/g, "_")
      : `news-${Date.now()}.jpg`;

    const result = await uploadImageToImageKit({
      file: buffer,
      fileName: safeFileName,
      folder,
    });

    return NextResponse.json(
      {
        url: result.url,
        fileId: result.fileId,
        width: result.width,
        height: result.height,
        thumbnailUrl: result.thumbnailUrl,
        filePath: result.filePath,
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ImageKit-এ ছবি আপলোড ব্যর্থ হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
