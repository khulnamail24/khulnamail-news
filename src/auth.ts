import crypto from "crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyPassword } from "@/lib/password";
import { User, type UserRole } from "@/models/User";

function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) {
          return null;
        }

        // 1. Check MongoDB newsroom users first
        try {
          await connectToDatabase();
          const dbUser = await User.findOne({ email })
            .select("+passwordHash")
            .lean();

          if (dbUser) {
            if (!dbUser.isActive) {
              return null;
            }
            if (!verifyPassword(password, dbUser.passwordHash)) {
              return null;
            }
            return {
              id: String(dbUser._id),
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role as UserRole,
            };
          }
        } catch {
          // Fall through to .env.local super-admin if MongoDB is temporarily unreachable
        }

        // 2. Fallback to primary .env.local super-admin
        const expectedEmail = process.env.ADMIN_USERNAME?.trim().toLowerCase();
        const expectedPassword = process.env.ADMIN_PASSWORD;

        if (!expectedEmail || !expectedPassword) {
          return null;
        }

        const emailOk = safeCompare(email, expectedEmail);
        const passwordOk = safeCompare(password, expectedPassword);

        if (!emailOk || !passwordOk) {
          return null;
        }

        return {
          id: "env-super-admin",
          name: "প্রধান অ্যাডমিন",
          email: expectedEmail,
          role: "admin" as UserRole,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = user.role ?? "admin";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (typeof token.id === "string") {
          session.user.id = token.id;
        }
        if (typeof token.email === "string") {
          session.user.email = token.email;
        }
        if (typeof token.name === "string") {
          session.user.name = token.name;
        }
        session.user.role =
          token.role === "admin" ||
          token.role === "editor" ||
          token.role === "reporter"
            ? token.role
            : "admin";
      }
      return session;
    },
  },
});
