import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { NEW_YEAR_2027_SETTING_KEY } from "@/lib/siteSettings";
import { SiteSetting } from "@/models/SiteSetting";

export const maxDuration = 15;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    await connectToDatabase();
    const doc = await SiteSetting.findOne({ key: NEW_YEAR_2027_SETTING_KEY })
      .select("enabled updatedAt")
      .lean();

    return NextResponse.json(
      {
        enabled: Boolean(doc?.enabled),
        updatedAt:
          doc?.updatedAt instanceof Date
            ? doc.updatedAt.toISOString()
            : null,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "সেটিং লোড করতে সমস্যা হয়েছে।",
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
    const body = (await request.json()) as { enabled?: unknown };
    if (typeof body.enabled !== "boolean") {
      return NextResponse.json(
        { error: "সঠিক boolean 'enabled' মান পাঠান।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const updated = await SiteSetting.findOneAndUpdate(
      { key: NEW_YEAR_2027_SETTING_KEY },
      {
        $set: {
          enabled: body.enabled,
          label: "Happy New Year 2027 Celebration Animation",
        },
      },
      { upsert: true, new: true }
    ).lean();

    try {
      revalidatePath("/");
    } catch {
      // Ignore outside request context
    }

    return NextResponse.json(
      {
        enabled: Boolean(updated?.enabled),
        updatedAt:
          updated?.updatedAt instanceof Date
            ? updated.updatedAt.toISOString()
            : new Date().toISOString(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "সেটিং আপডেট করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
