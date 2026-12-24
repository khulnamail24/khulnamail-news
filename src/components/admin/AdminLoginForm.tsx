"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import {
  AdminLangToggle,
  useAdminLang,
} from "@/components/admin/AdminLangContext";

export default function AdminLoginForm() {
  const router = useRouter();
  const { t } = useAdminLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError(
          t("Invalid email or password.", "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।")
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError(
        t(
          "Could not connect to the server.",
          "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f0f0f1] px-4 py-10">
      <div className="w-full max-w-[390px]">
        {/* Language Switcher */}
        <div className="mb-3 flex justify-end">
          <AdminLangToggle variant="light" />
        </div>

        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <Link href="/" className="mb-3 inline-block">
            <Image
              src="/logo.png"
              alt={t("Khulna Mail", "খুলনা মেইল")}
              width={210}
              height={70}
              priority
              className="h-auto w-[195px] object-contain"
            />
          </Link>
          <p className="text-[14px] font-semibold text-[#3c434a]">
            {t("Newsroom Admin Panel", "নিউজরুম অ্যাডমিন প্যানেল")}
          </p>
        </div>

        {/* Classic WordPress-style Login Card */}
        <div className="border border-[#c3c4c7] bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-[4px] w-full overflow-hidden">
            <div className="w-1/2 bg-brand-red" />
            <div className="w-1/2 bg-brand-green" />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 border-l-4 border-brand-red bg-red-50 px-3 py-2.5 text-[13.5px] font-medium text-[#b30000]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[14px] font-semibold text-[#1d2327]"
              >
                {t("Email (Username)", "ইমেইল (ইউজারনেম)")}
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gmail.com"
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[15px] text-[#1d2327] outline-none transition focus:border-brand-green focus:ring-1 focus:ring-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[14px] font-semibold text-[#1d2327]"
              >
                {t("Password", "পাসওয়ার্ড")}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-[#8c8f94] bg-white px-3 py-2 pr-20 text-[15px] text-[#1d2327] outline-none transition focus:border-brand-green focus:ring-1 focus:ring-brand-green"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-[12px] font-semibold text-[#026b06] hover:text-brand-red"
                >
                  {showPassword ? t("Hide", "লুকান") : t("Show", "দেখুন")}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full cursor-pointer bg-brand-green px-4 py-2.5 text-[15px] font-bold text-white transition hover:bg-brand-green-deep disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? t("Signing in...", "লগইন হচ্ছে...")
                : t("Sign In", "লগইন করুন")}
            </button>
          </form>
        </div>

        {/* Footer Back Link */}
        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-[13.5px] font-medium text-[#50575e] transition hover:text-brand-green"
          >
            {t("← Back to Khulna Mail Website", "← খুলনা মেইল ওয়েবসাইটে ফিরে যান")}
          </Link>
        </div>
      </div>
    </div>
  );
}
