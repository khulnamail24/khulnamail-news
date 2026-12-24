import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isValidAdSlot } from "@/lib/adSlots";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { Advertisement } from "@/models/Advertisement";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

interface CreateAdPayload {
  title?: string;
  slot?: string;
  image?: string;
  imageFileId?: string | null;
  linkUrl?: string | null;
  altText?: string;
  isActive?: boolean;
  order?: number;
}

function normalizeSafeUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return undefined;
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const slotParam = searchParams.get("slot")?.trim();
    const statusParam = searchParams.get("status")?.trim();

    const authed = await isAdminAuthenticated(request);
    const filter: Record<string, unknown> = {};

    if (slotParam && isValidAdSlot(slotParam)) {
      filter.slot = slotParam;
    }

    if (authed && statusParam === "all") {
      // return both active and inactive
    } else if (authed && statusParam === "inactive") {
      filter.isActive = false;
    } else {
      filter.isActive = true;
    }

    const ads = await Advertisement.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .lean();

    if (authed && (statusParam === "all" || statusParam === "active" || statusParam === "inactive")) {
      const [total, active, inactive] = await Promise.all([
        Advertisement.countDocuments({}),
        Advertisement.countDocuments({ isActive: true }),
        Advertisement.countDocuments({ isActive: false }),
      ]);
      return NextResponse.json(
        {
          count: ads.length,
          counts: { total, active, inactive },
          ads,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { count: ads.length, ads },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "বিজ্ঞাপনের তালিকা লোড করতে সমস্যা হয়েছে।",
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
    const body = (await request.json()) as CreateAdPayload;

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const slot = typeof body.slot === "string" ? body.slot.trim() : "";
    const image = typeof body.image === "string" ? body.image.trim() : "";

    if (!title || !image || !isValidAdSlot(slot)) {
      return NextResponse.json(
        { error: "বিজ্ঞাপনের শিরোনাম, সঠিক পজিশন এবং ব্যানার ছবি অবশ্যই দিতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rawLink = typeof body.linkUrl === "string" ? body.linkUrl.trim() : "";
    const linkUrl = normalizeSafeUrl(rawLink);
    if (rawLink && !linkUrl) {
      return NextResponse.json(
        { error: "সঠিক লিঙ্ক URL লিখুন (http://, https:// বা / দিয়ে শুরু)।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const ad = await Advertisement.create({
      title,
      slot,
      image,
      imageFileId:
        typeof body.imageFileId === "string" && body.imageFileId.trim()
          ? body.imageFileId.trim()
          : undefined,
      linkUrl,
      altText:
        typeof body.altText === "string" && body.altText.trim()
          ? body.altText.trim()
          : title,
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      order:
        typeof body.order === "number" && Number.isFinite(body.order)
          ? body.order
          : 0,
    });

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      { ad },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "বিজ্ঞাপন সংরক্ষণ করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
