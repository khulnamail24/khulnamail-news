"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BD_PRAYER_CITIES,
  calculateBangladeshPrayerTimes,
  getDhakaDateParts,
  type DhakaDateParts,
} from "@/lib/prayerTimes";

const STORAGE_KEY = "khulnamail-prayer-city";

type WaqtKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

const WAQT_ROWS: Array<{ key: WaqtKey; labelBn: string }> = [
  { key: "fajr", labelBn: "ফজর" },
  { key: "dhuhr", labelBn: "যোহর" },
  { key: "asr", labelBn: "আসর" },
  { key: "maghrib", labelBn: "মাগরিব" },
  { key: "isha", labelBn: "এশা" },
];

export default function PrayerTimesWidget() {
  const [cityId, setCityId] = useState<string>("khulna");
  const [dateParts, setDateParts] = useState<DhakaDateParts | null>(null);

  useEffect(() => {
    const sync = () => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && BD_PRAYER_CITIES.some((c) => c.id === saved)) {
          setCityId(saved);
        }
      } catch {
        // Ignore storage errors
      }
      setDateParts(getDhakaDateParts());
    };

    const timer = window.setTimeout(sync, 0);
    const interval = window.setInterval(() => {
      setDateParts(getDhakaDateParts());
    }, 60_000);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, []);

  const selectedCity = useMemo(
    () =>
      BD_PRAYER_CITIES.find((c) => c.id === cityId) ?? BD_PRAYER_CITIES[0],
    [cityId]
  );

  const schedule = useMemo(() => {
    if (!dateParts) return null;
    return calculateBangladeshPrayerTimes(
      dateParts.year,
      dateParts.month,
      dateParts.day,
      selectedCity.lat,
      selectedCity.lng
    );
  }, [dateParts, selectedCity]);

  const nextWaqtKey: WaqtKey | null = useMemo(() => {
    if (!schedule || !dateParts) return null;
    const nowMin = dateParts.minutesNow;
    for (const row of WAQT_ROWS) {
      if (schedule[row.key].minutesFromMidnight > nowMin) {
        return row.key;
      }
    }
    return "fajr";
  }, [schedule, dateParts]);

  const handleCityChange = (nextId: string) => {
    setCityId(nextId);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextId);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      aria-label="নামাজের সময়সূচি"
      className="w-full border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1a1f29]"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-center gap-1.5 border-l-4 border-brand-red bg-brand-green px-3 py-2 text-center text-white">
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
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
        <h2 className="truncate text-[16px] font-bold leading-none">
          নামাজের সময়সূচি
        </h2>
      </div>

      {/* Subheader: City, Date & Sunrise */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[12px] font-medium text-slate-600 dark:border-slate-700 dark:bg-[#141820] dark:text-slate-300">
        <div className="flex min-w-0 flex-col">
          <span className="truncate">
            {dateParts ? dateParts.formattedDateBn : "সময় লোড হচ্ছে..."}
          </span>
          <span className="font-semibold text-brand-green dark:text-emerald-400">
            সূর্যোদয়: {schedule ? `${schedule.sunrise.timeBn}` : "--:--"}
          </span>
        </div>

        <div>
          <label className="sr-only" htmlFor="prayer-city-select">
            বিভাগীয় শহর নির্বাচন করুন
          </label>
          <select
            id="prayer-city-select"
            value={cityId}
            onChange={(e) => handleCityChange(e.target.value)}
            className="cursor-pointer border border-slate-300 bg-white px-2 py-0.5 text-[13px] font-semibold text-slate-800 outline-none transition hover:border-brand-green focus:border-brand-green dark:border-slate-600 dark:bg-[#1a1f29] dark:text-slate-100"
          >
            {BD_PRAYER_CITIES.map((city) => (
              <option
                key={city.id}
                value={city.id}
                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
              >
                {city.nameBn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Prayer Times Rows */}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {WAQT_ROWS.map((row) => {
          const time = schedule ? schedule[row.key] : null;
          const isNext = nextWaqtKey === row.key;

          return (
            <li
              key={row.key}
              className={`flex items-center justify-between px-3 py-2 text-[14px] transition-colors ${
                isNext
                  ? "bg-emerald-50/90 font-bold text-brand-green dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "text-slate-800 dark:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`inline-block h-2 w-2 shrink-0 ${
                    isNext
                      ? "bg-brand-red"
                      : "bg-brand-green/60 dark:bg-emerald-500/60"
                  }`}
                />
                <span>{row.labelBn}</span>
                {isNext && (
                  <span className="bg-brand-red px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    পরবর্তী
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400">
                  {time ? time.periodBn : ""}
                </span>
                <span className="text-[15px] font-bold">
                  {time ? time.timeBn : "--:--"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Footer note */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-1 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:bg-[#141820]/70 dark:text-slate-400">
        {selectedCity.nameBn} ও পার্শ্ববর্তী এলাকার সময় (হানাফি)
      </div>
    </section>
  );
}
