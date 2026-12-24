import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { BreakingHeadline } from "@/models/BreakingHeadline";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function normalizeSafeHref(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  return undefined;
}

function revalidateTicker() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside request context
  }
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status")?.trim();
    const authed = await isAdminAuthenticated(request);

    const filter: Record<string, unknown> = {};
    if (authed && statusParam === "all") {
      // return active and paused
    } else if (authed && statusParam === "inactive") {
      filter.isActive = false;
    } else {
      filter.isActive = true;
    }

    const items = await BreakingHeadline.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .lean();

    if (
      authed &&
      (statusParam === "all" ||
        statusParam === "active" ||
        statusParam === "inactive")
    ) {
      const [total, active, inactive] = await Promise.all([
        BreakingHeadline.countDocuments({}),
        BreakingHeadline.countDocuments({ isActive: true }),
        BreakingHeadline.countDocuments({ isActive: false }),
      ]);
      return NextResponse.json(
        { count: items.length, counts: { total, active, inactive }, items },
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
            : "Failed to load headlines.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to the admin panel." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await connectToDatabase();

    const body = (await request.json()) as {
      title?: string;
      href?: string | null;
      isActive?: boolean;
    };

    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { error: "Headline text is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rawHref = typeof body.href === "string" ? body.href.trim() : "";
    const href = normalizeSafeHref(rawHref);
    if (rawHref && !href) {
      return NextResponse.json(
        { error: "Enter a valid URL starting with /, #, http://, or https://." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Place newly added breaking headline first by shifting existing orders down
    await BreakingHeadline.updateMany({}, { $inc: { order: 1 } });

    const item = await BreakingHeadline.create({
      title,
      href,
      order: 1,
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
    });

    revalidateTicker();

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
            : "Failed to create headline.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to the admin panel." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as { orderedIds?: string[] };
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json(
        { error: "orderedIds must be an array." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const validIds = body.orderedIds.filter(
      (id): id is string =>
        typeof id === "string" && mongoose.Types.ObjectId.isValid(id)
    );

    if (validIds.length === 0) {
      return NextResponse.json(
        { ok: true, updated: 0 },
        { headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    await BreakingHeadline.bulkWrite(
      validIds.map((id, index) => ({
        updateOne: {
          filter: { _id: new mongoose.Types.ObjectId(id) },
          update: { $set: { order: index + 1 } },
        },
      }))
    );

    revalidateTicker();

    return NextResponse.json(
      { ok: true, updated: validIds.length },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save headline order.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
