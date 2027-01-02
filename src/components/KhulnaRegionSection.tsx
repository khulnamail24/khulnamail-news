"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import SectionHeader from "@/components/SectionHeader";
import {
  KHULNA_DISTRICTS,
  type KhulnaDistrict,
  type KhulnaNewsItem,
} from "@/data/khulnaRegionNews";
import { dedupeByHref } from "@/lib/articleDedupe";
import type { LiveArticleSummary } from "@/lib/liveArticles";

function RegionalCard({ item }: { item: KhulnaNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="flex flex-col">
        <div className="relative aspect-[354/201] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute left-2.5 top-2.5 rounded-xs bg-brand-red px-2 py-0.5 text-[12px] font-bold text-white shadow-xs">
            {item.district}
          </span>
        </div>

        <h3 className="mt-2.5 text-[16.5px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17.5px]">
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

export default function KhulnaRegionSection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const [selectedDistrict, setSelectedDistrict] =
    useState<KhulnaDistrict>("সব জেলা");

  const mappedLive: KhulnaNewsItem[] = liveItems.map((item) => ({
    id: item.id,
    district: (KHULNA_DISTRICTS.includes(item.district as KhulnaDistrict) &&
    item.district !== "সব জেলা"
      ? item.district
      : "খুলনা") as KhulnaNewsItem["district"],
    title: item.title,
    summary: item.summary,
    image: item.image,
    imageAlt: item.imageAlt,
    timeAgo: "সদ্য প্রকাশিত",
    href: item.href,
  }));

  const allItems = dedupeByHref(mappedLive);
  if (allItems.length === 0) return null;
  const isAllView = selectedDistrict === "সব জেলা";
  const featuredItem = allItems[0];
  const gridItems = allItems.slice(1, 5);
  const filteredItems = allItems.filter(
    (item) => item.district === selectedDistrict
  );

  return (
    <section
      id="khulna"
      aria-label="খুলনাঞ্চল"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="খুলনাঞ্চল" href="#khulna-all" />

      {/* District Filter Tabs */}
      <div
        role="tablist"
        aria-label="খুলনা বিভাগের জেলা নির্বাচন করুন"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto py-3.5"
      >
        {KHULNA_DISTRICTS.map((district) => {
          const isActive = selectedDistrict === district;
          return (
            <button
              key={district}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedDistrict(district)}
              className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[14px] font-semibold transition-colors ${
                isActive
                  ? "bg-brand-green text-white shadow-xs"
                  : "bg-[#F3FAF3] text-[#141715] hover:bg-[#E2F2E2] dark:bg-[#1a221d] dark:text-slate-200 dark:hover:bg-[#233028]"
              }`}
            >
              {district}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      {isAllView ? (
        <div className="mt-1 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-6">
          {/* Left Featured Regional Story */}
          <article className="lg:col-span-5">
            <Link
              href={featuredItem.href}
              className="group flex h-full flex-col border border-[#026B06]/20 bg-[#F7FBF7] p-4 transition-colors hover:border-[#026B06]/40 dark:border-[#026B06]/35 dark:bg-[#141c17]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                <Image
                  src={featuredItem.image}
                  alt={featuredItem.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-xs bg-brand-green px-2.5 py-0.5 text-[13px] font-bold text-white shadow-xs">
                  {featuredItem.district}
                </span>
              </div>

              <h3 className="mt-3.5 text-[21px] font-bold leading-[1.35] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[23px]">
                {featuredItem.title}
              </h3>

              <p className="mt-2 line-clamp-3 text-[15px] leading-[1.6] text-slate-600 dark:text-slate-300">
                {featuredItem.summary}
              </p>
            </Link>
          </article>

          {/* Right 2x2 Regional Photo Grid */}
          <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:col-span-7">
            {gridItems.map((item) => (
              <RegionalCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[15px] font-semibold text-slate-700 dark:text-slate-300">
              <span className="text-brand-green dark:text-emerald-400">
                {selectedDistrict}
              </span>{" "}
              জেলার সর্বশেষ সংবাদ
            </p>
            <button
              type="button"
              onClick={() => setSelectedDistrict("সব জেলা")}
              className="cursor-pointer text-[14px] font-bold text-brand-red hover:underline"
            >
              সব জেলা দেখুন
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#141c17]"
              >
                <RegionalCard item={item} />
                <p className="mt-2 text-[14.5px] leading-[1.55] text-slate-600 dark:text-slate-300">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
