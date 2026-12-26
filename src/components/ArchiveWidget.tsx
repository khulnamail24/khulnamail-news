"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BN_MONTHS,
  getDhakaDateParts,
  toBanglaDigits,
} from "@/lib/prayerTimes";

const WEEKDAY_HEADERS_SAT_FIRST = [
  "শনি",
  "রবি",
  "সোম",
  "মঙ্গল",
  "বুধ",
  "বৃহঃ",
  "শুক্র",
];

const START_YEAR = 2020;

function parseIsoParts(
  iso?: string
): { year: number; month: number; day: number } | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function buildIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function ArchiveWidget({
  initialDate,
}: {
  initialDate?: string;
}) {
  const router = useRouter();
  const parsedInitial = useMemo(
    () => parseIsoParts(initialDate),
    [initialDate]
  );

  const [todayIso, setTodayIso] = useState<string>("");
  const [maxYear, setMaxYear] = useState<number>(2026);
  const [viewYear, setViewYear] = useState<number>(parsedInitial?.year ?? 2026);
  const [viewMonth, setViewMonth] = useState<number>(
    parsedInitial?.month ?? 12
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const today = getDhakaDateParts();
      setTodayIso(today.isoDate);
      setMaxYear(today.year);
      if (!parsedInitial) {
        setViewYear(today.year);
        setViewMonth(today.month);
      } else {
        setViewYear(parsedInitial.year);
        setViewMonth(parsedInitial.month);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [parsedInitial]);

  const yearOptions = useMemo(() => {
    const top = Math.max(maxYear, viewYear, START_YEAR);
    const years: number[] = [];
    for (let y = top; y >= START_YEAR; y -= 1) {
      years.push(y);
    }
    return years;
  }, [maxYear, viewYear]);

  const calendarCells = useMemo(() => {
    // JS getUTCDay(): 0=Sun..6=Sat -> map to Saturday-first: Sat=0, Sun=1, ..., Fri=6
    const firstDayJs = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const leadingBlanks = (firstDayJs + 1) % 7;
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();

    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < leadingBlanks; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        day: d,
        iso: buildIsoDate(viewYear, viewMonth, d),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      if (viewYear <= START_YEAR) return;
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      if (viewYear >= maxYear) return;
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDate = (iso: string) => {
    router.push(`/archive?date=${encodeURIComponent(iso)}`);
  };

  const isNextMonthDisabled =
    Boolean(todayIso) &&
    viewYear === maxYear &&
    viewMonth >= Number.parseInt(todayIso.slice(5, 7), 10);
  const isPrevMonthDisabled = viewYear <= START_YEAR && viewMonth <= 1;

  return (
    <section
      aria-label="আর্কাইভ"
      className="w-full border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1a1f29]"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-center gap-1.5 border-l-4 border-brand-green bg-brand-red px-3 py-2 text-center text-white">
        <svg
          className="h-4 w-4 shrink-0 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="4" rx="1" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <h2 className="text-[16px] font-bold leading-none">আর্কাইভ</h2>
      </div>

      {/* Month & Year Controls */}
      <div className="flex items-center justify-between gap-1.5 border-b border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-slate-700 dark:bg-[#141820]">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={isPrevMonthDisabled}
          aria-label="আগের মাস"
          className="flex h-7 w-7 shrink-0 items-center justify-center border border-slate-300 bg-white text-base font-bold text-slate-700 transition hover:border-brand-green hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-[#1a1f29] dark:text-slate-200"
        >
          ‹
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
          <label className="sr-only" htmlFor="archive-month-select">
            মাস নির্বাচন করুন
          </label>
          <select
            id="archive-month-select"
            value={viewMonth}
            onChange={(e) => setViewMonth(Number.parseInt(e.target.value, 10))}
            className="min-w-0 flex-1 cursor-pointer border border-slate-300 bg-white px-1.5 py-1 text-[13px] font-semibold text-slate-800 outline-none focus:border-brand-green dark:border-slate-600 dark:bg-[#1a1f29] dark:text-slate-100"
          >
            {BN_MONTHS.map((label, idx) => (
              <option key={label} value={idx + 1}>
                {label}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="archive-year-select">
            বছর নির্বাচন করুন
          </label>
          <select
            id="archive-year-select"
            value={viewYear}
            onChange={(e) => setViewYear(Number.parseInt(e.target.value, 10))}
            className="w-[74px] shrink-0 cursor-pointer border border-slate-300 bg-white px-1.5 py-1 text-[13px] font-semibold text-slate-800 outline-none focus:border-brand-green dark:border-slate-600 dark:bg-[#1a1f29] dark:text-slate-100"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {toBanglaDigits(y)}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={goNextMonth}
          disabled={isNextMonthDisabled}
          aria-label="পরের মাস"
          className="flex h-7 w-7 shrink-0 items-center justify-center border border-slate-300 bg-white text-base font-bold text-slate-700 transition hover:border-brand-green hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-[#1a1f29] dark:text-slate-200"
        >
          ›
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="p-2.5">
        <div className="mb-1 grid grid-cols-7 gap-1 text-center">
          {WEEKDAY_HEADERS_SAT_FIRST.map((dayName, idx) => (
            <span
              key={dayName}
              className={`py-0.5 text-[11px] font-bold ${
                idx === 6
                  ? "text-brand-red"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {dayName}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <span key={`empty-${idx}`} className="h-7" />;
            }

            const isToday = Boolean(todayIso) && cell.iso === todayIso;
            const isSelected = Boolean(initialDate) && cell.iso === initialDate;
            const isFuture = Boolean(todayIso) && cell.iso > todayIso;

            return (
              <button
                key={cell.iso}
                type="button"
                disabled={isFuture}
                onClick={() => handleSelectDate(cell.iso)}
                aria-label={`${toBanglaDigits(cell.day)} ${BN_MONTHS[viewMonth - 1]} ${toBanglaDigits(viewYear)} তারিখের সংবাদ দেখুন`}
                aria-current={isToday ? "date" : undefined}
                className={`flex h-7 items-center justify-center border text-[13px] tabular-nums transition ${
                  isSelected
                    ? "border-brand-red bg-brand-red font-bold text-white"
                    : isToday
                      ? "border-brand-green bg-emerald-50 font-bold text-brand-green hover:bg-brand-green hover:text-white dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : isFuture
                        ? "cursor-not-allowed border-transparent text-slate-300 dark:text-slate-600"
                        : "cursor-pointer border-slate-200 bg-white font-medium text-slate-700 hover:border-brand-green hover:bg-brand-green hover:text-white dark:border-slate-700 dark:bg-[#141820] dark:text-slate-200 dark:hover:border-emerald-500 dark:hover:bg-brand-green dark:hover:text-white"
                }`}
              >
                {toBanglaDigits(cell.day)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Quick Actions */}
      <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 bg-slate-50 text-center text-[13px] font-bold dark:divide-slate-700 dark:border-slate-700 dark:bg-[#141820]">
        <Link
          href={todayIso ? `/archive?date=${encodeURIComponent(todayIso)}` : "/archive"}
          className="px-2 py-2 text-brand-green transition hover:bg-brand-green hover:text-white dark:text-emerald-400 dark:hover:bg-brand-green dark:hover:text-white"
        >
          আজকের সব খবর
        </Link>
        <Link
          href="/archive"
          className="px-2 py-2 text-brand-red transition hover:bg-brand-red hover:text-white dark:hover:bg-brand-red dark:hover:text-white"
        >
          সব আর্কাইভ দেখুন
        </Link>
      </div>
    </section>
  );
}
