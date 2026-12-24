"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AdminLang = "en" | "bn";

const STORAGE_KEY = "khulnamail-admin-lang";
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

interface AdminLangContextValue {
  lang: AdminLang;
  setLang: (next: AdminLang) => void;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;
  fmtNum: (num: number | string) => string;
  fmtDate: (dateString?: string) => string;
}

const AdminLangContext = createContext<AdminLangContextValue | null>(null);

export function AdminLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AdminLang>("en");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "en" || stored === "bn") {
          setLangState(stored);
        }
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setLang = useCallback((next: AdminLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: AdminLang = prev === "en" ? "bn" : "en";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (en: string, bn: string) => (lang === "en" ? en : bn),
    [lang]
  );

  const fmtNum = useCallback(
    (num: number | string) => {
      const str = String(num);
      if (lang === "en") return str;
      return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
    },
    [lang]
  );

  const fmtDate = useCallback(
    (dateString?: string) => {
      if (!dateString) return "—";
      const parsed = new Date(dateString);
      if (Number.isNaN(parsed.getTime())) return dateString;
      try {
        return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "bn-BD", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(parsed);
      } catch {
        return parsed.toLocaleDateString();
      }
    },
    [lang]
  );

  const value = useMemo<AdminLangContextValue>(
    () => ({ lang, setLang, toggleLang, t, fmtNum, fmtDate }),
    [lang, setLang, toggleLang, t, fmtNum, fmtDate]
  );

  return (
    <AdminLangContext.Provider value={value}>
      {children}
    </AdminLangContext.Provider>
  );
}

export function useAdminLang(): AdminLangContextValue {
  const ctx = useContext(AdminLangContext);
  if (ctx) return ctx;
  return {
    lang: "en",
    setLang: () => {},
    toggleLang: () => {},
    t: (en) => en,
    fmtNum: (num) => String(num),
    fmtDate: (dateString) => {
      if (!dateString) return "—";
      const parsed = new Date(dateString);
      if (Number.isNaN(parsed.getTime())) return dateString;
      return parsed.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    },
  };
}

export function AdminLangToggle({
  variant = "dark",
}: {
  variant?: "dark" | "light";
}) {
  const { lang, setLang } = useAdminLang();
  const isDark = variant === "dark";

  return (
    <div
      role="group"
      aria-label="Dashboard language"
      className={`inline-flex shrink-0 items-center overflow-hidden border text-[12px] font-bold ${
        isDark
          ? "border-white/20 bg-white/10"
          : "border-[#c3c4c7] bg-[#f6f7f7]"
      }`}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`cursor-pointer px-2.5 py-1 transition ${
          lang === "en"
            ? "bg-brand-green text-white"
            : isDark
              ? "text-slate-200 hover:bg-white/10 hover:text-white"
              : "text-[#3c434a] hover:bg-slate-200"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        aria-pressed={lang === "bn"}
        className={`cursor-pointer px-2.5 py-1 transition ${
          lang === "bn"
            ? "bg-brand-green text-white"
            : isDark
              ? "text-slate-200 hover:bg-white/10 hover:text-white"
              : "text-[#3c434a] hover:bg-slate-200"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
