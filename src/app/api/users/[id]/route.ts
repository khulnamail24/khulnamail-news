import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { USER_ROLES, User, type UserRole } from "@/models/User";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function isValidRole(value: string): value is UserRole {
  return USER_ROLES.includes(value as UserRole);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  if (session.role !== "admin") {
    return NextResponse.json(
      { error: "ইউজার আপডেট করার অনুমতি শুধুমাত্র অ্যাডমিনিস্ট্রেটরের আছে।" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "এই সিস্টেম অ্যাডমিন অ্যাকাউন্টটি এখান থেকে পরিবর্তন করা যাবে না।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const existing = await User.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "ইউজারটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const $set: Record<string, unknown> = {};

    if ("name" in body && typeof body.name === "string" && body.name.trim()) {
      $set.name = body.name.trim();
    }

    if ("role" in body && typeof body.role === "string") {
      const role = body.role.trim();
      if (!isValidRole(role)) {
        return NextResponse.json(
          { error: "সঠিক রোল নির্বাচন করুন।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      if (session.id === id && role !== "admin") {
        return NextResponse.json(
          { error: "নিজের অ্যাডমিন রোল পরিবর্তন করা যাবে না।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.role = role;
    }

    if ("isActive" in body && typeof body.isActive === "boolean") {
      if (session.id === id && !body.isActive) {
        return NextResponse.json(
          { error: "নিজের অ্যাকাউন্ট বন্ধ করা যাবে না।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.isActive = body.isActive;
    }

    if ("password" in body && typeof body.password === "string" && body.password.length > 0) {
      if (body.password.length < 6) {
        return NextResponse.json(
          { error: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      $set.passwordHash = hashPassword(body.password);
    }

    if (Object.keys($set).length === 0) {
      return NextResponse.json(
        { error: "আপডেট করার মতো কোনো তথ্য দেওয়া হয়নি।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true }
    )
      .select("-passwordHash")
      .lean();

    return NextResponse.json(
      {
        user: updated
          ? {
              _id: String(updated._id),
              name: updated.name,
              email: updated.email,
              role: updated.role,
              isActive: updated.isActive,
              isSystemAdmin: false,
              createdAt: updated.createdAt,
            }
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
            : "ইউজার আপডেট করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  if (session.role !== "admin") {
    return NextResponse.json(
      { error: "ইউজার মুছে ফেলার অনুমতি শুধুমাত্র অ্যাডমিনিস্ট্রেটরের আছে।" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "প্রধান সিস্টেম অ্যাডমিন অ্যাকাউন্টটি মুছে ফেলা যাবে না।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (session.id === id) {
      return NextResponse.json(
        { error: "বর্তমানে লগইন করা নিজের অ্যাকাউন্টটি মুছে ফেলা যাবে না।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();
    const deleted = await User.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { error: "ইউজারটি পাওয়া যায়নি।" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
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
            : "ইউজার মুছে ফেলতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
