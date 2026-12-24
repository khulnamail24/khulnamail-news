import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { BreakingHeadline } from "@/models/BreakingHeadline";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function normalizeSafeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  return null;
}

function revalidateTicker() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside request context
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated(request);
  if (!authed) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to the admin panel." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid headline ID." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const existing = await BreakingHeadline.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "Headline not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};

    if ("title" in body && typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json(
          { error: "Headline text cannot be empty." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.title = title;
    }

    if ("href" in body) {
      const raw = body.href;
      if (raw === null || (typeof raw === "string" && !raw.trim())) {
        $unset.href = 1;
      } else if (typeof raw === "string") {
        const normalized = normalizeSafeHref(raw);
        if (!normalized) {
          return NextResponse.json(
            {
              error:
                "Enter a valid URL starting with /, #, http://, or https://.",
            },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        $set.href = normalized;
      }
    }

    if ("isActive" in body && typeof body.isActive === "boolean") {
      $set.isActive = body.isActive;
    }

    if (
      "order" in body &&
      typeof body.order === "number" &&
      Number.isFinite(body.order)
    ) {
      $set.order = body.order;
    }

    const updateDoc: Record<string, unknown> = {};
    if (Object.keys($set).length > 0) updateDoc.$set = $set;
    if (Object.keys($unset).length > 0) updateDoc.$unset = $unset;

    if (Object.keys(updateDoc).length === 0) {
      return NextResponse.json(
        { error: "No fields provided to update." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const item = await BreakingHeadline.findByIdAndUpdate(id, updateDoc, {
      new: true,
      runValidators: true,
    }).lean();

    revalidateTicker();

    return NextResponse.json({ item }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update headline.",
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
      { error: "Authentication required. Please sign in to the admin panel." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid headline ID." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const deleted = await BreakingHeadline.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "Headline not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    revalidateTicker();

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
            : "Failed to delete headline.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
