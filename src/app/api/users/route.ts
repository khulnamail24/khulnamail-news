import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/adminAuth";
import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { USER_ROLES, User, type UserRole } from "@/models/User";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface CreateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  isActive?: boolean;
}

function isValidRole(value: string): value is UserRole {
  return USER_ROLES.includes(value as UserRole);
}

export async function GET(request: Request) {
  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  if (session.role !== "admin") {
    return NextResponse.json(
      { error: "এই সেকশনটি শুধুমাত্র অ্যাডমিনিস্ট্রেটরের জন্য।" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await connectToDatabase();
    const docs = await User.find({})
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    const envEmail = process.env.ADMIN_USERNAME?.trim().toLowerCase();
    const systemUser = envEmail
      ? [
          {
            _id: "env-super-admin",
            name: "প্রধান অ্যাডমিন (সিস্টেম)",
            email: envEmail,
            role: "admin" as UserRole,
            isActive: true,
            isSystemAdmin: true,
          },
        ]
      : [];

    const dbUsers = docs.map((doc) => ({
      _id: String(doc._id),
      name: doc.name,
      email: doc.email,
      role: doc.role as UserRole,
      isActive: doc.isActive,
      isSystemAdmin: false,
      createdAt: doc.createdAt,
    }));

    const users = [...systemUser, ...dbUsers];
    const active = users.filter((u) => u.isActive).length;
    const inactive = users.length - active;

    return NextResponse.json(
      {
        count: users.length,
        counts: { total: users.length, active, inactive },
        users,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ইউজারের তালিকা লোড করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession(request);
  if (!session) {
    return NextResponse.json(
      { error: "অনুমোদন প্রয়োজন। অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  if (session.role !== "admin") {
    return NextResponse.json(
      { error: "নতুন ইউজার যোগ করার অনুমতি শুধুমাত্র অ্যাডমিনিস্ট্রেটরের আছে।" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as CreateUserPayload;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = typeof body.role === "string" ? body.role.trim() : "reporter";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "নাম, ইমেইল এবং পাসওয়ার্ড অবশ্যই দিতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "সঠিক ইমেইল ঠিকানা লিখুন।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!isValidRole(role)) {
      return NextResponse.json(
        { error: "সঠিক রোল নির্বাচন করুন (admin, editor বা reporter)।" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const envEmail = process.env.ADMIN_USERNAME?.trim().toLowerCase();
    if (envEmail && email === envEmail) {
      return NextResponse.json(
        { error: "এই ইমেইলটি প্রধান সিস্টেম অ্যাডমিন হিসেবে ইতিমধ্যেই সংরক্ষিত।" },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    await connectToDatabase();

    const exists = await User.exists({ email });
    if (exists) {
      return NextResponse.json(
        { error: "এই ইমেইল দিয়ে ইতিমধ্যেই একজন ইউজার রয়েছে।" },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const passwordHash = hashPassword(password);
    const created = await User.create({
      name,
      email,
      passwordHash,
      role,
      isActive: typeof body.isActive === "boolean" ? body.isActive : true,
    });

    return NextResponse.json(
      {
        user: {
          _id: String(created._id),
          name: created.name,
          email: created.email,
          role: created.role,
          isActive: created.isActive,
          isSystemAdmin: false,
          createdAt: created.createdAt,
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    const isDuplicate =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000;

    if (isDuplicate) {
      return NextResponse.json(
        { error: "এই ইমেইল দিয়ে ইতিমধ্যেই একজন ইউজার রয়েছে।" },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "নতুন ইউজার তৈরি করতে সমস্যা হয়েছে।",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
