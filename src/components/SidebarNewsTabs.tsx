"use client";

import Link from "next/link";
import { useState } from "react";
import { LATEST_NEWS, MOST_READ_NEWS } from "@/data/leadNews";

type TabKey = "latest" | "popular";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

function toBengaliNumber(num: number): string {
  return String(num).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);
}

export default function SidebarNewsTabs() {
  const [activeTab, setActiveTab] = useState<TabKey>("latest");
  const activeItems = (activeTab === "latest" ? LATEST_NEWS : MOST_READ_NEWS).slice(
    0,
    8
  );

  return (
    <aside
      aria-label="সর্বশেষ ও সর্বাধিক পঠিত সংবাদ"
      className="flex flex-col overflow-hidden border border-[#026B06]/25 bg-[#F3FAF3] shadow-sm dark:border-[#026B06]/40 dark:bg-[#141c17]"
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

      {/* News List */}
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
              <span className="text-[15px] font-semibold leading-[1.42] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400">
                {item.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Bottom Full-Width Action Bar */}
      <Link
        href="/"
        className="flex h-[44px] shrink-0 items-center justify-center bg-brand-green text-[15.5px] font-bold text-white transition-colors hover:bg-brand-green-deep"
      >
        সব খবর &raquo;
      </Link>
    </aside>
  );
}
