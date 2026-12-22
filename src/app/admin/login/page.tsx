import type { Metadata } from "next";
import { Suspense } from "react";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const instant = false;

export const metadata: Metadata = {
  title: "অ্যাডমিন লগইন | খুলনা মেইল",
  robots: { index: false, follow: false },
};

function LoginLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f0f1]">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-9 w-9 animate-spin border-4 border-brand-green border-t-transparent" />
        <p className="text-[15px] font-semibold text-[#1d2327]">
          লগইন পেজ লোড হচ্ছে...
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginLoadingFallback />}>
      <AdminLoginForm />
    </Suspense>
  );
}
