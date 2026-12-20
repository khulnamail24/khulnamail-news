"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LATEST_NEWS, LEAD_STORY, MOST_READ_NEWS } from "@/data/leadNews";

type TabKey = "latest" | "popular";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBengaliNumber(num: number): string {
  return String(num).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);
}

export default function LeadSection() {
  const [activeTab, setActiveTab] = useState<TabKey>("latest");
  const activeItems = activeTab === "latest" ? LATEST_NEWS : MOST_READ_NEWS;

  return (
    <section
      aria-label="প্রধান সংবাদ"
      className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left Column: Hero Lead Story */}
        <article>
          <Link
            href={LEAD_STORY.href}
            className="group relative block h-[300px] w-full overflow-hidden bg-slate-900 shadow-sm sm:h-[420px] lg:h-[520px] xl:h-[560px]"
          >
            <Image
              src={LEAD_STORY.image}
              alt={LEAD_STORY.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />

            {/* Bottom Dark Gradient Scrim */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/45 to-transparent"
              aria-hidden="true"
            />

            {/* Headline Overlay */}
            <div className="absolute inset-x-0 bottom-0 px-5 pb-6 pt-10 sm:px-7 sm:pb-8 lg:px-8">
              <h1 className="text-[22px] font-bold leading-[1.3] text-white drop-shadow-md transition-colors duration-200 group-hover:text-emerald-200 sm:text-[28px] lg:text-[32px] xl:text-[36px]">
                {LEAD_STORY.title}
              </h1>
            </div>

            {/* Subtle Brand Dual-Color Bottom Edge */}
            <div className="absolute inset-x-0 bottom-0 flex h-1" aria-hidden="true">
              <span className="h-full w-1/2 bg-brand-green" />
              <span className="h-full w-1/2 bg-brand-red" />
            </div>
          </Link>
        </article>

        {/* Right Column: Slim Tabbed Latest / Most Read Panel */}
        <aside
          aria-label="সর্বশেষ ও সর্বাধিক পঠিত সংবাদ"
          className="flex h-[460px] flex-col overflow-hidden border border-[#026B06]/25 bg-[#F3FAF3] shadow-sm dark:border-[#026B06]/40 dark:bg-[#141c17] lg:h-[520px] xl:h-[560px]"
        >
          {/* Top 2-Column Tabs */}
          <div className="grid h-[46px] shrink-0 grid-cols-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "latest"}
              onClick={() => setActiveTab("latest")}
              className={`cursor-pointer text-[15.5px] font-bold transition-colors xl:text-[16.5px] ${
                activeTab === "latest"
                  ? "bg-brand-red text-white"
                  : "bg-[#EAECEF] text-slate-800 hover:bg-[#DFE6DF] dark:bg-[#232936] dark:text-slate-200 dark:hover:bg-[#2a333f]"
              }`}
            >
              সর্বশেষ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "popular"}
              onClick={() => setActiveTab("popular")}
              className={`cursor-pointer text-[15.5px] font-bold transition-colors xl:text-[16.5px] ${
                activeTab === "popular"
                  ? "bg-brand-red text-white"
                  : "bg-[#EAECEF] text-slate-800 hover:bg-[#DFE6DF] dark:bg-[#232936] dark:text-slate-200 dark:hover:bg-[#2a333f]"
              }`}
            >
              সর্বাধিক পঠিত
            </button>
          </div>

          {/* Scrollable Numbered List */}
          <div
            role="tabpanel"
            className="lead-scrollbar flex-1 overflow-y-auto"
          >
            <ul className="divide-y divide-[#026B06]/15 dark:divide-white/10">
              {activeItems.map((item, index) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="group flex items-start gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-[#E7F4E7] dark:hover:bg-white/5"
                  >
                    <span className="mt-0.5 w-6 shrink-0 text-center text-[22px] font-bold leading-none text-brand-red">
                      {toBengaliNumber(index + 1)}
                    </span>
                    <span className="text-[15px] font-semibold leading-[1.42] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[15.5px]">
                      {item.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom Full-Width Action Bar */}
          <Link
            href="#all-news"
            className="flex h-[44px] shrink-0 items-center justify-center bg-brand-green text-[15.5px] font-bold text-white transition-colors hover:bg-brand-green-deep"
          >
            সব খবর &raquo;
          </Link>
        </aside>
      </div>
    </section>
  );
}
