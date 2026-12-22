import type { Metadata } from "next";
import { Suspense } from "react";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const instant = false;

export const metadata: Metadata = {
  title: "অ্যাডমিন ড্যাশবোর্ড | খুলনা মেইল",
  robots: { index: false, follow: false },
};

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f0f1]">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-9 w-9 animate-spin border-4 border-brand-green border-t-transparent" />
        <p className="text-[15px] font-semibold text-[#1d2327]">
          অ্যাডমিন ড্যাশবোর্ড লোড হচ্ছে...
        </p>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminDashboard />
    </Suspense>
  );
}
