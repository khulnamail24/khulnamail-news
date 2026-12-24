"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import { AdminLangProvider } from "@/components/admin/AdminLangContext";

export default function AdminAuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SessionProvider>
      <AdminLangProvider>{children}</AdminLangProvider>
    </SessionProvider>
  );
}
