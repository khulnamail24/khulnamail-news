"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { NAV_ITEMS, SOCIAL_LINKS, type NavItem, SocialItem } from "@/data/navigation";

interface SpeechRecognitionResultAlternative {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  0: SpeechRecognitionResultAlternative;
}

interface SpeechRecognitionResultListLike {
  0: SpeechRecognitionResultItem;
}

interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);
}

function formatBengaliDate(date: Date): string {
  try {
    const weekday = new Intl.DateTimeFormat("bn-BD", { weekday: "long" }).format(date);
    const day = new Intl.DateTimeFormat("bn-BD", { day: "numeric" }).format(date);
    const month = new Intl.DateTimeFormat("bn-BD", { month: "long" }).format(date);
    const year = new Intl.DateTimeFormat("bn-BD", { year: "numeric" }).format(date);
    return toBengaliDigits(`${weekday}, ${day} ${month}, ${year}, খুলনা`);
  } catch {
    return toBengaliDigits(`${date.toLocaleDateString()}, খুলনা`);
  }
}

function SocialIcon({ id }: { id: SocialItem["id"] }) {
  switch (id) {
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="h-[21px] w-[21px] text-[#FF0000]" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className="h-[21px] w-[21px] text-[#1877F2]" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-[#111827] dark:text-slate-100" fill="currentColor" aria-hidden="true">
          <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.5L6.4 22H3.3l7.3-8.4L.8 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-[21px] w-[21px] text-[#0A66C2]" fill="currentColor" aria-hidden="true">
          <path d="M6.9 8.6H3.4V20h3.5V8.6ZM5.2 3.4a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.6 13.5c0-3.3-1.8-5.1-4.5-5.1-1.6 0-2.7.9-3.2 1.7V8.6H9.5c.1.8 0 11.4 0 11.4H13v-6.4c0-.3 0-.7.1-.9.3-.7.9-1.4 2-1.4 1.4 0 2 1.1 2 2.6V20h3.5v-6.5Z" />
        </svg>
      );
  }
}

type LiveNavItem = Omit<NavItem, "children"> & {
  id?: string;
  children?: Array<{ id?: string; label: string; href: string }>;
};

export default function Navbar() {
  const [bengaliDate, setBengaliDate] = useState<string>("");
  const [isDark, setIsDark] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState<boolean>(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
  const [selectedArchiveDate, setSelectedArchiveDate] = useState<string>("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [expandedDrawerItem, setExpandedDrawerItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [navItems, setNavItems] = useState<LiveNavItem[]>(NAV_ITEMS);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);

  const calendarRef = useRef<HTMLDivElement | null>(null);
  const mobileCalendarRef = useRef<HTMLDivElement | null>(null);
  const navBarRef = useRef<HTMLElement | null>(null);
  const navScrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Initialize live Bengali date and persisted dark mode strictly on client
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date();
      setBengaliDate(formatBengaliDate(now));
      setSelectedArchiveDate(now.toISOString().split("T")[0]);

      try {
        const storedTheme = window.localStorage.getItem("khulnamail-theme");
        const shouldBeDark = storedTheme === "dark";
        document.documentElement.classList.toggle("dark", shouldBeDark);
        setIsDark(shouldBeDark);
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Fetch live navbar items managed from /admin (falls back seamlessly to NAV_ITEMS)
  useEffect(() => {
    let active = true;
    async function loadLiveNav() {
      try {
        const res = await fetch("/api/categories", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          items?: Array<{
            _id?: string;
            slug?: string;
            name: string;
            href: string;
            navPlacement: "main" | "more" | "none";
            isActive: boolean;
          }>;
        };
        if (!active || !Array.isArray(data.items) || data.items.length === 0) {
          return;
        }
        const seenMain = new Set<string>();
        const mainItems: LiveNavItem[] = [];
        const seenMore = new Set<string>();
        const moreChildren: Array<{ id?: string; label: string; href: string }> = [];

        for (const i of data.items) {
          if (!i.isActive) continue;
          const label = i.name.trim();
          if (!label) continue;
          const id = i._id || i.slug || label;

          if (i.navPlacement === "main") {
            if (seenMain.has(label)) continue;
            seenMain.add(label);
            mainItems.push({ id, label, href: i.href });
          } else if (i.navPlacement === "more") {
            if (seenMore.has(label)) continue;
            seenMore.add(label);
            moreChildren.push({ id, label, href: i.href });
          }
        }

        const combined: LiveNavItem[] =
          moreChildren.length > 0
            ? [
                ...mainItems,
                {
                  id: "__more__",
                  label: "আরও",
                  href: moreChildren[0].href || "/#photo-gallery",
                  children: moreChildren,
                },
              ]
            : mainItems;

        if (combined.length > 0) {
          setNavItems(combined);
        }
      } catch {
        // Keep static NAV_ITEMS fallback on network error
      }
    }
    void loadLiveNav();
    return () => {
      active = false;
    };
  }, []);

  // Track horizontal scroll overflow on mobile navbar for arrow indicators
  useEffect(() => {
    const el = navScrollRef.current;
    if (!el) return;

    const updateScrollArrows = () => {
      setCanScrollLeft(el.scrollLeft > 4);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };

    const rafId = window.requestAnimationFrame(updateScrollArrows);
    el.addEventListener("scroll", updateScrollArrows, { passive: true });
    window.addEventListener("resize", updateScrollArrows);

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", updateScrollArrows);
      window.removeEventListener("resize", updateScrollArrows);
    };
  }, [navItems]);

  function scrollNavBy(delta: number) {
    navScrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  // Close popovers and drawer on Escape or outside click
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDrawerOpen(false);
        setIsCalendarOpen(false);
        setOpenDropdown(null);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        calendarRef.current &&
        !calendarRef.current.contains(target) &&
        (!mobileCalendarRef.current || !mobileCalendarRef.current.contains(target))
      ) {
        setIsCalendarOpen(false);
      }
      if (navBarRef.current && !navBarRef.current.contains(target)) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isDrawerOpen]);

  // Auto-dismiss transient search/archive notice
  useEffect(() => {
    if (!statusNotice) return;
    const timeout = window.setTimeout(() => setStatusNotice(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [statusNotice]);

  function toggleDarkMode() {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        window.localStorage.setItem("khulnamail-theme", next ? "dark" : "light");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setStatusNotice("অনুসন্ধানের জন্য কিছু লিখুন।");
      return;
    }
    setStatusNotice(`"${trimmed}" — অনুসন্ধান ফলাফল পেজ শীঘ্রই যুক্ত হবে।`);
    setIsDrawerOpen(false);
    setIsMobileSearchOpen(false);
  }

  function handleVoiceSearch() {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const speechWindow = window as WindowWithSpeech;
    const SpeechRecognitionClass =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setStatusNotice("আপনার ব্রাউজারে ভয়েস অনুসন্ধান সাপোর্ট করে না।");
      return;
    }

    const recognition = new SpeechRecognitionClass();
    recognition.lang = "bn-BD";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setStatusNotice(`ভয়েস ইনপুট: "${transcript}"`);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setStatusNotice("ভয়েস ইনপুট নেওয়া যায়নি। আবার চেষ্টা করুন।");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }

  function handleArchiveDateChange(value: string) {
    setSelectedArchiveDate(value);
    if (value) {
      setStatusNotice(`${toBengaliDigits(value)} তারিখের আর্কাইভ শীঘ্রই যুক্ত হবে।`);
      setIsCalendarOpen(false);
    }
  }

  return (
    <>
      {/* Top White Masthead with Halftone Dotted World Map */}
      <header className="relative w-full border-b border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-[#161a22]">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[url('/images/header-dot-map.svg')] bg-cover bg-center bg-no-repeat opacity-[0.42] dark:opacity-[0.22]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.18)_48%,rgba(255,255,255,0)_78%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(22,26,34,0.72)_0%,rgba(22,26,34,0.18)_50%,rgba(22,26,34,0)_80%)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-3 sm:px-6 lg:px-8 lg:py-5">
          {/* Desktop 3-Column Masthead */}
          <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-6">
            {/* Left: Menu + Search + Date */}
            <div className="flex flex-col items-start gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  aria-label="মেনু খুলুন"
                  className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1e2430] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </button>

                <form
                  onSubmit={handleSearchSubmit}
                  className="flex h-11 w-[290px] xl:w-[340px] items-center rounded-full border border-slate-300 bg-white px-4 transition focus-within:border-[#E60000] focus-within:ring-2 focus-within:ring-[#E60000]/15 dark:border-slate-700 dark:bg-[#1e2430]"
                >
                  <button
                    type="submit"
                    aria-label="অনুসন্ধান করুন"
                    className="mr-2.5 shrink-0 text-[#E60000] transition hover:scale-105"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5" />
                    </svg>
                  </button>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="অনুসন্ধান করুন..."
                    className="w-full bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    aria-label="ভয়েস অনুসন্ধান"
                    title="ভয়েস অনুসন্ধান"
                    className={`ml-2.5 shrink-0 transition ${
                      isListening
                        ? "text-[#E60000] animate-pulse"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="9" y="3" width="6" height="11" rx="3" />
                      <path d="M5 10a7 7 0 0 0 14 0M12 17v4M9 21h6" />
                    </svg>
                  </button>
                </form>
              </div>

              <div className="min-h-[22px] pl-[56px] text-[15px] font-medium text-slate-600 dark:text-slate-400">
                {bengaliDate || "\u00A0"}
              </div>
            </div>

            {/* Center: HD Logo */}
            <div className="flex items-center justify-center px-4">
              <Link href="/" aria-label="খুলনা মেইল হোম" className="inline-flex items-center">
                <Image
                  src="/logo.png"
                  alt="খুলনা মেইল"
                  width={1024}
                  height={341}
                  priority
                  className="h-[82px] w-auto xl:h-[96px]"
                />
              </Link>
            </div>

            {/* Right: Social Circular Icons + Theme Toggle + Calendar */}
            <div className="flex flex-col items-center gap-2 justify-self-end">
              <div className="flex items-center gap-3">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAECEF] transition hover:scale-105 hover:bg-slate-300/80 dark:bg-[#252c38] dark:hover:bg-slate-700"
                  >
                    <SocialIcon id={item.id} />
                  </a>
                ))}

                <button
                  type="button"
                  onClick={toggleDarkMode}
                  aria-label={isDark ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
                  title={isDark ? "লাইট মোড" : "ডার্ক মোড"}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAECEF] text-slate-800 transition hover:scale-105 hover:bg-slate-300/80 dark:bg-[#252c38] dark:text-amber-300 dark:hover:bg-slate-700"
                >
                  {isDark ? (
                    <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="relative" ref={calendarRef}>
                <button
                  type="button"
                  onClick={() => setIsCalendarOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#D9232D] transition hover:opacity-80"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
                  </svg>
                  <span>ক্যালেন্ডার</span>
                </button>

                {isCalendarOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-3.5 shadow-xl dark:border-slate-700 dark:bg-[#1e2430]">
                    <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      আর্কাইভ তারিখ নির্বাচন করুন
                    </p>
                    <input
                      type="date"
                      value={selectedArchiveDate}
                      onChange={(event) => handleArchiveDateChange(event.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-[#E60000] focus:outline-none dark:border-slate-600 dark:bg-[#161a22] dark:text-slate-100"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Masthead */}
          <div className="flex flex-col gap-2.5 lg:hidden">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="মেনু খুলুন"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#1e2430] dark:text-slate-200"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>

              <Link href="/" aria-label="খুলনা মেইল হোম" className="flex items-center justify-center">
                <Image
                  src="/logo.png"
                  alt="খুলনা মেইল"
                  width={1024}
                  height={341}
                  priority
                  className="h-[56px] w-auto sm:h-[66px]"
                />
              </Link>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                  aria-label="অনুসন্ধান খুলুন"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAECEF] text-[#E60000] dark:bg-[#252c38]"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  aria-label={isDark ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAECEF] text-slate-800 dark:bg-[#252c38] dark:text-amber-300"
                >
                  {isDark ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isMobileSearchOpen && (
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-11 w-full items-center rounded-full border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-[#1e2430]"
              >
                <button type="submit" aria-label="অনুসন্ধান করুন" className="mr-2.5 shrink-0 text-[#E60000]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="অনুসন্ধান করুন..."
                  autoFocus
                  className="w-full bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  aria-label="ভয়েস অনুসন্ধান"
                  className={`ml-2.5 shrink-0 ${isListening ? "text-[#E60000] animate-pulse" : "text-slate-500 dark:text-slate-400"}`}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="3" width="6" height="11" rx="3" />
                    <path d="M5 10a7 7 0 0 0 14 0M12 17v4M9 21h6" />
                  </svg>
                </button>
              </form>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[14px] dark:border-slate-800">
              <span className="truncate font-medium text-slate-600 dark:text-slate-400">
                {bengaliDate || "\u00A0"}
              </span>
              <div className="relative shrink-0" ref={mobileCalendarRef}>
                <button
                  type="button"
                  onClick={() => setIsCalendarOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#D9232D]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="17" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
                  </svg>
                  <span>ক্যালেন্ডার</span>
                </button>

                {isCalendarOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-lg border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-[#1e2430]">
                    <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      আর্কাইভ তারিখ নির্বাচন করুন
                    </p>
                    <input
                      type="date"
                      value={selectedArchiveDate}
                      onChange={(event) => handleArchiveDateChange(event.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 dark:border-slate-600 dark:bg-[#161a22] dark:text-slate-100"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Red-to-Green Category Bar */}
      <nav
        ref={navBarRef}
        aria-label="প্রধান ক্যাটাগরি মেনু"
        className="sticky top-0 z-40 w-full bg-[linear-gradient(90deg,#DC0000_0%,#C80000_44%,#026B06_56%,#035B07_100%)] shadow-sm"
      >
        <div className="relative mx-auto max-w-[1440px] lg:px-8">
          <div
            ref={navScrollRef}
            className="no-scrollbar flex items-center justify-start overflow-x-auto px-3 sm:px-6 lg:justify-center lg:overflow-visible lg:px-0"
          >
            <ul className="flex h-[52px] xl:h-[56px] items-center gap-0.5 xl:gap-1 whitespace-nowrap pr-10 text-[16px] xl:text-[17px] font-medium text-white lg:pr-0">
              {/* Home Icon */}
              <li className="shrink-0">
                <Link
                  href="/"
                  aria-label="হোম"
                  className="flex h-[52px] xl:h-[56px] items-center px-3 xl:px-3.5 text-white transition hover:bg-white/10"
                >
                  <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="currentColor" aria-hidden="true">
                    <path d="M12 3 2.5 11.4a.75.75 0 0 0 .5 1.3H5V20a1 1 0 0 0 1 1h4.5v-5.5h3V21H18a1 1 0 0 0 1-1v-7.3h2a.75.75 0 0 0 .5-1.3L12 3Z" />
                  </svg>
                </Link>
              </li>

              {navItems.map((item, idx) => {
                const hasChildren = Boolean(item.children?.length);
                const isOpen = openDropdown === item.label;

                return (
                  <li
                    key={item.id ?? `${item.label}-${idx}`}
                    className="relative shrink-0"
                    onMouseEnter={() => {
                      if (hasChildren) setOpenDropdown(item.label);
                    }}
                    onMouseLeave={() => {
                      if (hasChildren) setOpenDropdown(null);
                    }}
                  >
                    {hasChildren ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDropdown((prev) => (prev === item.label ? null : item.label))
                          }
                          aria-expanded={isOpen}
                          className="flex h-[52px] xl:h-[56px] items-center gap-1 px-3 xl:px-3.5 text-white/95 transition hover:bg-white/10 hover:text-white"
                        >
                          <span>{item.label}</span>
                          <svg
                            viewBox="0 0 20 20"
                            className={`h-4 w-4 transition-transform duration-150 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m5 7.5 5 5 5-5" />
                          </svg>
                        </button>

                        {isOpen && (
                          <ul className="hidden lg:block absolute right-0 top-full z-50 min-w-[185px] rounded-b-md border border-slate-200 bg-white py-1.5 text-slate-800 shadow-xl dark:border-slate-700 dark:bg-[#1e2430] dark:text-slate-100">
                            {item.children?.map((sub, subIdx) => (
                              <li key={sub.id ?? `${sub.label}-${subIdx}`}>
                                <Link
                                  href={sub.href}
                                  onClick={() => setOpenDropdown(null)}
                                  className="block px-4 py-2.5 text-[15px] transition hover:bg-[#F3FAF3] hover:text-brand-green dark:hover:bg-white/10 dark:hover:text-emerald-400"
                                >
                                  {sub.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <Link
                        href={item.href}
                        className="flex h-[52px] xl:h-[56px] items-center px-3 xl:px-3.5 text-white/95 transition hover:bg-white/10 hover:text-white"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollNavBy(-180)}
              aria-label="পূর্ববর্তী মেনু দেখুন"
              className="absolute inset-y-0 left-0 z-10 flex w-11 items-center justify-start bg-gradient-to-r from-[#DC0000] via-[#DC0000]/95 to-transparent pl-1.5 text-white lg:hidden"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                <svg
                  viewBox="0 0 20 20"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m12.5 5-5 5 5 5" />
                </svg>
              </span>
            </button>
          )}

          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollNavBy(180)}
              aria-label="আরও মেনু দেখুন"
              className="absolute inset-y-0 right-0 z-10 flex w-12 items-center justify-end bg-gradient-to-l from-[#035B07] via-[#035B07]/95 to-transparent pr-1.5 text-white lg:hidden"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                <svg
                  viewBox="0 0 20 20"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m7.5 5 5 5-5 5" />
                </svg>
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* Transient Feedback Toast */}
      {statusNotice && (
        <div
          role="status"
          className="fixed bottom-14 right-5 z-50 max-w-sm rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-[#1e2430] dark:text-slate-100"
        >
          {statusNotice}
        </div>
      )}

      {/* Slide-Over Navigation Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="সাইট মেনু"
            className="relative z-10 flex h-full w-[320px] max-w-[85vw] flex-col bg-white shadow-2xl dark:bg-[#161a22]"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <Link href="/" onClick={() => setIsDrawerOpen(false)}>
                <Image
                  src="/logo.png"
                  alt="খুলনা মেইল"
                  width={1024}
                  height={341}
                  className="h-12 w-auto"
                />
              </Link>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="p-3.5 border-b border-slate-100 dark:border-slate-800">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-9 items-center rounded-full border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-[#1e2430]"
              >
                <button type="submit" aria-label="অনুসন্ধান করুন" className="mr-2 text-[#E60000]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="অনুসন্ধান করুন..."
                  className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />
              </form>
            </div>

            <div className="flex-1 overflow-y-auto px-2 py-2">
              <ul className="space-y-0.5 text-[16px] font-medium text-slate-800 dark:text-slate-100">
                <li>
                  <Link
                    href="/"
                    onClick={() => setIsDrawerOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-brand-green" fill="currentColor" aria-hidden="true">
                      <path d="M12 3 2.5 11.4a.75.75 0 0 0 .5 1.3H5V20a1 1 0 0 0 1 1h4.5v-5.5h3V21H18a1 1 0 0 0 1-1v-7.3h2a.75.75 0 0 0 .5-1.3L12 3Z" />
                    </svg>
                    <span>হোম</span>
                  </Link>
                </li>

                {navItems.map((item, idx) => {
                  const hasChildren = Boolean(item.children?.length);
                  const isExpanded = expandedDrawerItem === item.label;

                  return (
                    <li key={item.id ?? `${item.label}-${idx}`}>
                      {hasChildren ? (
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedDrawerItem((prev) =>
                                prev === item.label ? null : item.label
                              )
                            }
                            aria-expanded={isExpanded}
                            className="flex w-full items-center justify-between rounded-md px-3 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <span>{item.label}</span>
                            <svg
                              viewBox="0 0 20 20"
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="m5 7.5 5 5 5-5" />
                            </svg>
                          </button>

                          {isExpanded && (
                            <ul className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-brand-green/40 pl-3 text-[15px] font-normal text-slate-600 dark:text-slate-300">
                              {item.children?.map((sub, subIdx) => (
                                <li key={sub.id ?? `${sub.label}-${subIdx}`}>
                                  <Link
                                    href={sub.href}
                                    onClick={() => setIsDrawerOpen(false)}
                                    className="block rounded-md px-2 py-2 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={() => setIsDrawerOpen(false)}
                          className="block rounded-md px-3 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
              <div className="flex items-center justify-center gap-3">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-label={item.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAECEF] transition hover:scale-105 dark:bg-[#252c38]"
                  >
                    <SocialIcon id={item.id} />
                  </a>
                ))}
              </div>
              {bengaliDate && (
                <p className="mt-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
                  {bengaliDate}
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
