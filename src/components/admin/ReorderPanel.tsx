"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import {
  ADMIN_CATEGORIES,
  articleHasCategory,
  articleHasTopNews,
  type AdminCategoryOption,
} from "@/lib/adminConstants";

export interface ReorderArticleItem {
  slug: string;
  title: string;
  category: string;
  categories?: string[];
  district?: string;
  section: string;
  image: string;
  isPublished: boolean;
  homeOrder?: number;
  categoryOrder?: number;
}

interface ReorderPanelProps {
  articles: ReorderArticleItem[];
  categories?: AdminCategoryOption[];
  onSaved: () => Promise<void>;
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

type ReorderMode = "homepage" | "category";

function getHomepageSlotLabel(
  index: number,
  t: (en: string, bn: string) => string,
  fmtNum: (n: number) => string
): { label: string; badgeClass: string } {
  if (index === 0) {
    return {
      label: t("★ Main Lead", "★ প্রধান লিড (Lead)"),
      badgeClass: "bg-brand-red text-white",
    };
  }
  if (index <= 3) {
    return {
      label: t(`Left Col ${index}`, `বাম কলাম ${fmtNum(index)}`),
      badgeClass: "bg-brand-green text-white",
    };
  }
  if (index <= 9) {
    return {
      label: t(`Center Col ${index - 3}`, `মাঝের কলাম ${fmtNum(index - 3)}`),
      badgeClass: "bg-[#1d2327] text-white",
    };
  }
  return {
    label: t(`Extra ${index + 1}`, `অতিরিক্ত ${fmtNum(index + 1)}`),
    badgeClass: "bg-slate-200 text-slate-700",
  };
}

function computeInitialHomepageSlugs(articles: ReorderArticleItem[]): string[] {
  const published = articles.filter((a) => a.isPublished);
  const pinned = published
    .filter(
      (a) =>
        articleHasTopNews(a) ||
        typeof a.homeOrder === "number" ||
        a.section === "lead" ||
        a.section === "featured"
    )
    .sort((a, b) => {
      const aRank =
        typeof a.homeOrder === "number"
          ? a.homeOrder
          : a.section === "lead"
            ? 1
            : 999;
      const bRank =
        typeof b.homeOrder === "number"
          ? b.homeOrder
          : b.section === "lead"
            ? 1
            : 999;
      return aRank - bRank;
    });

  // Never show an empty reorder list if published articles exist in MongoDB
  if (pinned.length > 0) {
    return pinned.map((a) => a.slug);
  }
  return published.slice(0, 10).map((a) => a.slug);
}

function computeInitialCategorySlugs(
  articles: ReorderArticleItem[],
  category: string
): string[] {
  const isTop = articleHasTopNews({ category });
  return articles
    .filter((a) =>
      isTop
        ? a.isPublished &&
          (articleHasTopNews(a) ||
            a.section === "lead" ||
            a.section === "featured" ||
            typeof a.homeOrder === "number")
        : a.isPublished && articleHasCategory(a, category)
    )
    .sort((a, b) => {
      if (isTop) {
        const aRank =
          typeof a.homeOrder === "number"
            ? a.homeOrder
            : a.section === "lead"
              ? 1
              : 999;
        const bRank =
          typeof b.homeOrder === "number"
            ? b.homeOrder
            : b.section === "lead"
              ? 1
              : 999;
        return aRank - bRank;
      }
      const aHas = typeof a.categoryOrder === "number";
      const bHas = typeof b.categoryOrder === "number";
      if (aHas && bHas) return (a.categoryOrder as number) - (b.categoryOrder as number);
      if (aHas) return -1;
      if (bHas) return 1;
      return 0;
    })
    .map((a) => a.slug);
}

function moveItem(list: string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export default function ReorderPanel({
  articles,
  categories,
  onSaved,
  onNotice,
  onUnauthorized,
}: ReorderPanelProps) {
  const { t, fmtNum } = useAdminLang();
  const categoryList = useMemo(() => {
    const source =
      categories && categories.length > 0 ? categories : ADMIN_CATEGORIES;
    const seen = new Set<string>();
    const unique: AdminCategoryOption[] = [];
    for (const cat of source) {
      const label = cat.label.trim();
      if (!label || seen.has(label)) continue;
      seen.add(label);
      unique.push({ ...cat, label });
    }
    return unique.length > 0 ? unique : ADMIN_CATEGORIES;
  }, [categories]);
  const [mode, setMode] = useState<ReorderMode>("homepage");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categoryList[0].label
  );
  const [searchPool, setSearchPool] = useState("");
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Store local unsaved overrides per mode/category; null means derive directly from props
  const [homepageDraft, setHomepageDraft] = useState<string[] | null>(null);
  const [categoryDrafts, setCategoryDrafts] = useState<Record<string, string[]>>({});

  // Drag state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const articleMap = useMemo(() => {
    const map = new Map<string, ReorderArticleItem>();
    for (const item of articles) {
      map.set(item.slug, item);
    }
    return map;
  }, [articles]);

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.isPublished),
    [articles]
  );

  const hasAnyPinnedHome = useMemo(
    () =>
      publishedArticles.some(
        (a) =>
          typeof a.homeOrder === "number" ||
          a.section === "lead" ||
          a.section === "featured"
      ),
    [publishedArticles]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of publishedArticles) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [publishedArticles]);

  const baseHomepageSlugs = useMemo(
    () => computeInitialHomepageSlugs(articles),
    [articles]
  );

  const baseCategorySlugs = useMemo(
    () => computeInitialCategorySlugs(articles, selectedCategory),
    [articles, selectedCategory]
  );

  const currentSlugs = useMemo(() => {
    const raw =
      mode === "homepage"
        ? homepageDraft ?? baseHomepageSlugs
        : categoryDrafts[selectedCategory] ?? baseCategorySlugs;
    return raw.filter((slug) => articleMap.has(slug));
  }, [
    articleMap,
    baseCategorySlugs,
    baseHomepageSlugs,
    categoryDrafts,
    homepageDraft,
    mode,
    selectedCategory,
  ]);

  const isDirty = useMemo(() => {
    if (mode === "homepage") {
      return homepageDraft !== null;
    }
    return selectedCategory in categoryDrafts;
  }, [categoryDrafts, homepageDraft, mode, selectedCategory]);

  const availablePool = useMemo(() => {
    if (mode !== "homepage") return [];
    const activeSet = new Set(currentSlugs);
    const q = searchPool.trim().toLowerCase();
    return publishedArticles.filter((item) => {
      if (activeSet.has(item.slug)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.district?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [currentSlugs, mode, publishedArticles, searchPool]);

  function updateCurrentSlugs(next: string[]) {
    if (mode === "homepage") {
      setHomepageDraft(next);
    } else {
      setCategoryDrafts((prev) => ({
        ...prev,
        [selectedCategory]: next,
      }));
    }
  }

  function resetCurrentDraft() {
    if (mode === "homepage") {
      setHomepageDraft(null);
    } else {
      setCategoryDrafts((prev) => {
        const copy = { ...prev };
        delete copy[selectedCategory];
        return copy;
      });
    }
  }

  function handleSwitchToCategoryMode() {
    setMode("category");
    const currentCount = categoryCounts.get(selectedCategory) ?? 0;
    if (currentCount === 0) {
      const firstPopulated = categoryList.find(
        (cat) => (categoryCounts.get(cat.label) ?? 0) > 0
      );
      if (firstPopulated) {
        setSelectedCategory(firstPopulated.label);
      }
    }
  }

  async function handleImportStarterNews() {
    setSeeding(true);
    try {
      const res = await fetch("/api/articles/seed", { method: "POST" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        inserted?: number;
        total?: number;
        error?: string;
      };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t(
              "Failed to import demo news into database.",
              "ডেমো সংবাদ ডাটাবেজে আনা যায়নি।"
            )
        );
        return;
      }
      await onSaved();
      setHomepageDraft(null);
      setCategoryDrafts({});
      if ((data.inserted ?? 0) > 0) {
        onNotice(
          "success",
          t(
            `${data.inserted ?? 0} articles imported! You can now reorder and edit all sections.`,
            `${fmtNum(data.inserted ?? 0)}টি সংবাদ ডাটাবেজে যুক্ত হয়েছে! এখন সব সেকশনের সংবাদ রিঅর্ডার ও এডিট করতে পারবেন।`
          )
        );
      } else {
        onNotice(
          "success",
          t(
            "All demo news articles are already in the database.",
            "সাইটের সব ডেমো সংবাদ ইতিমধ্যেই ডাটাবেজে আছে।"
          )
        );
      }
    } catch {
      onNotice(
        "error",
        t("Lost connection to server.", "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।")
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleSaveOrder() {
    setSaving(true);
    try {
      const payload =
        mode === "homepage"
          ? { mode: "homepage", orderedSlugs: currentSlugs }
          : {
              mode: "category",
              category: selectedCategory,
              orderedSlugs: currentSlugs,
            };

      const res = await fetch("/api/articles/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        onUnauthorized();
        return;
      }

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotice(
          "error",
          data.error || t("Failed to save order.", "ক্রম সংরক্ষণ করতে সমস্যা হয়েছে।")
        );
        return;
      }

      await onSaved();
      resetCurrentDraft();
      onNotice(
        "success",
        mode === "homepage"
          ? t(
              "Homepage Lead & Featured order saved!",
              "হোমপেজের প্রধান লিড ও ফিচার্ড ক্রম সফলভাবে সেভ হয়েছে!"
            )
          : t(
              `Order saved for "${selectedCategory}"!`,
              `“${selectedCategory}” বিভাগের সংবাদের ক্রম সফলভাবে সেভ হয়েছে!`
            )
      );
    } catch {
      onNotice(
        "error",
        t("Lost connection to server.", "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#1d2327]">
            {t("Reorder", "রিঅর্ডার (Reorder)")}
          </h1>
          <p className="text-[13.5px] text-[#50575e]">
            {t(
              "Drag & drop or use buttons to choose the Lead Story and arrange where other articles appear.",
              "কোন সংবাদটি প্রধান লিড হবে এবং বাকি সংবাদগুলো কোথায় দেখাবে তা টেনে (Drag & Drop) বা বাটন দিয়ে সাজান"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDirty && (
            <>
              <span className="bg-amber-100 px-2.5 py-1 text-[12.5px] font-bold text-amber-800">
                {t("Unsaved changes", "পরিবর্তন সেভ হয়নি")}
              </span>
              <button
                type="button"
                onClick={resetCurrentDraft}
                className="cursor-pointer border border-[#8c8f94] bg-white px-3 py-2 text-[13.5px] font-semibold text-[#1d2327] hover:bg-slate-50"
              >
                {t("Reset", "রিসেট")}
              </button>
            </>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveOrder()}
            className="cursor-pointer bg-brand-green px-4 py-2 text-[14px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
          >
            {saving
              ? t("Saving...", "সেভ হচ্ছে...")
              : t("✓ Save Order", "✓ ক্রম সেভ করুন")}
          </button>
        </div>
      </div>

      {/* Starter News Import Banner (shown prominently while DB has few articles) */}
      {publishedArticles.length < 20 && (
        <div className="flex flex-col justify-between gap-3 border border-brand-green/40 border-l-4 border-l-brand-green bg-[#f3faf3] px-4 py-3.5 sm:flex-row sm:items-center">
          <div className="text-[13.5px] text-[#1d2327]">
            <p className="font-bold text-brand-green-deep">
              {t(
                `Only ${publishedArticles.length} published article(s) in database`,
                `ডাটাবেজে এখন মাত্র ${fmtNum(publishedArticles.length)}টি প্রকাশিত সংবাদ আছে`
              )}
            </p>
            <p className="mt-0.5 text-[#3c434a]">
              {t(
                "Import the site's starter demo articles into MongoDB with one click to reorder & edit every section. Your own articles remain untouched.",
                "হোমপেজে থাকা বাকি ডেমো সংবাদগুলো (বাংলাদেশ, খুলনাঞ্চল, আন্তর্জাতিক, স্পোর্টস ইত্যাদি) রিঅর্ডার ও এডিট করতে এক ক্লিকে ডাটাবেজে এনে নিন। আপনার নিজের লেখা সংবাদ অক্ষত থাকবে।"
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleImportStarterNews()}
            className="shrink-0 cursor-pointer bg-[#1d2327] px-4 py-2 text-[13.5px] font-bold text-white transition hover:bg-brand-green disabled:opacity-60"
          >
            {seeding
              ? t("Importing...", "ডাটাবেজে আনা হচ্ছে...")
              : t(
                  "📥 Import Demo News to DB",
                  "📥 সাইটের সব ডেমো সংবাদ ডাটাবেজে আনুন"
                )}
          </button>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#c3c4c7] pb-3">
        <button
          type="button"
          onClick={() => setMode("homepage")}
          className={`cursor-pointer px-4 py-2 text-[14px] font-bold transition ${
            mode === "homepage"
              ? "bg-brand-red text-white"
              : "border border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-green"
          }`}
        >
          {t("Homepage Lead & Featured", "হোমপেজ লিড ও ফিচার্ড")}
        </button>
        <button
          type="button"
          onClick={handleSwitchToCategoryMode}
          className={`cursor-pointer px-4 py-2 text-[14px] font-bold transition ${
            mode === "category"
              ? "bg-brand-red text-white"
              : "border border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-green"
          }`}
        >
          {t("By Category", "বিভাগ অনুযায়ী রিঅর্ডার")}
        </button>

        {mode === "category" && (
          <select
            aria-label={t("Select category", "বিভাগ নির্বাচন করুন")}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="ml-auto border border-brand-green bg-white px-3 py-2 text-[14px] font-semibold text-[#1d2327] outline-none"
          >
            {categoryList.map((cat, idx) => (
              <option key={`${cat.label}-${idx}`} value={cat.label}>
                {cat.label} ({fmtNum(categoryCounts.get(cat.label) ?? 0)})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Category Pills with Live Counts */}
      {mode === "category" && (
        <div className="flex flex-wrap gap-1.5">
          {categoryList.map((cat, idx) => {
            const count = categoryCounts.get(cat.label) ?? 0;
            const active = selectedCategory === cat.label;
            return (
              <button
                key={`${cat.label}-${idx}`}
                type="button"
                onClick={() => setSelectedCategory(cat.label)}
                className={`cursor-pointer border px-2.5 py-1 text-[12.5px] font-semibold transition ${
                  active
                    ? "border-brand-green bg-brand-green text-white"
                    : count > 0
                      ? "border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-green"
                      : "border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300"
                }`}
              >
                {cat.label} ({fmtNum(count)})
              </button>
            );
          })}
        </div>
      )}

      {/* Active Ordered List */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[14.5px] font-bold text-[#1d2327]">
            {mode === "homepage"
              ? t(
                  `Active Homepage Order (${currentSlugs.length})`,
                  `সক্রিয় হোমপেজ ক্রম (${fmtNum(currentSlugs.length)}টি সংবাদ)`
                )
              : t(
                  `"${selectedCategory}" Order (${currentSlugs.length})`,
                  `“${selectedCategory}” বিভাগের ক্রম (${fmtNum(currentSlugs.length)}টি সংবাদ)`
                )}
          </h2>
          <span className="text-[12.5px] text-[#50575e]">
            {mode === "homepage" && !hasAnyPinnedHome && currentSlugs.length > 0
              ? t(
                  'Arrange & click "✓ Save Order" to pin on homepage',
                  "সাজিয়ে ‘✓ ক্রম সেভ করুন’ ক্লিক করলে হোমপেজে পিন হয়ে যাবে"
                )
              : t(
                  "The #1 item at the top displays as the Lead Story",
                  "সর্বোচ্চ উপরে (১ নং) থাকা সংবাদটি লিড হিসেবে দেখাবে"
                )}
          </span>
        </div>

        {currentSlugs.length === 0 ? (
          <div className="space-y-3 p-8 text-center text-[14px] text-[#50575e]">
            <p>
              {mode === "homepage"
                ? t(
                    "No published articles pinned in homepage top list yet.",
                    "হোমপেজের টপ লিস্টে এখনো কোনো প্রকাশিত সংবাদ নেই।"
                  )
                : t(
                    `No published articles in "${selectedCategory}" yet.`,
                    `“${selectedCategory}” বিভাগে এখনো কোনো প্রকাশিত সংবাদ নেই।`
                  )}
            </p>
            {publishedArticles.length < 20 && (
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleImportStarterNews()}
                className="cursor-pointer bg-brand-green px-4 py-2 text-[13.5px] font-bold text-white hover:bg-brand-green-deep disabled:opacity-60"
              >
                {seeding
                  ? t("Importing...", "ডাটাবেজে আনা হচ্ছে...")
                  : t(
                      "📥 Import Demo News to DB",
                      "📥 সাইটের সব ডেমো সংবাদ ডাটাবেজে আনুন"
                    )}
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {currentSlugs.map((slug, index) => {
              const article = articleMap.get(slug);
              if (!article) return null;

              const slotInfo =
                mode === "homepage"
                  ? getHomepageSlotLabel(index, t, fmtNum)
                  : index === 0
                    ? {
                        label: t("★ Category Lead", "★ বিভাগীয় লিড"),
                        badgeClass: "bg-brand-red text-white",
                      }
                    : {
                        label: t(`Rank ${index + 1}`, `ক্রম ${fmtNum(index + 1)}`),
                        badgeClass: "bg-brand-green text-white",
                      };

              const isDropTarget =
                dragOverIndex === index && dragIndex !== null && dragIndex !== index;

              return (
                <li
                  key={slug}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(index);
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === index) setDragOverIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== index) {
                      updateCurrentSlugs(moveItem(currentSlugs, dragIndex, index));
                    }
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`flex flex-col gap-3 px-4 py-3 transition sm:flex-row sm:items-center ${
                    isDropTarget
                      ? "border-t-2 border-brand-green bg-emerald-50"
                      : index === 0
                        ? "bg-red-50/40"
                        : "hover:bg-[#f6f7f7]"
                  }`}
                >
                  {/* Drag Handle + Sharp Thumbnail + Info */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      title={t("Drag to reorder", "টেনে অবস্থান পরিবর্তন করুন")}
                      className="cursor-grab select-none text-[18px] font-bold text-slate-400 active:cursor-grabbing"
                    >
                      ⋮⋮
                    </span>

                    <div className="relative h-[48px] w-[76px] shrink-0 overflow-hidden bg-slate-200">
                      <Image
                        src={article.image}
                        alt={article.title}
                        fill
                        sizes="76px"
                        className="object-cover object-center"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 text-[11.5px] font-bold ${slotInfo.badgeClass}`}
                        >
                          {slotInfo.label}
                        </span>
                        <span className="text-[12px] font-medium text-[#50575e]">
                          {article.category}
                          {article.district ? ` • ${article.district}` : ""}
                        </span>
                      </div>
                      <p className="truncate text-[14.5px] font-bold text-[#1d2327]">
                        {article.title}
                      </p>
                    </div>
                  </div>

                  {/* Quick Position Controls */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                    {index !== 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentSlugs(moveItem(currentSlugs, index, 0))
                        }
                        className="cursor-pointer border border-brand-red bg-white px-2.5 py-1 text-[12px] font-bold text-brand-red transition hover:bg-brand-red hover:text-white"
                      >
                        {t("★ Make Lead", "★ লিড করুন")}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={index === 0}
                      title={t("Move up", "এক ধাপ উপরে")}
                      onClick={() =>
                        updateCurrentSlugs(moveItem(currentSlugs, index, index - 1))
                      }
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-2 py-1 text-[13px] font-bold text-[#1d2327] hover:border-brand-green disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      disabled={index === currentSlugs.length - 1}
                      title={t("Move down", "এক ধাপ নিচে")}
                      onClick={() =>
                        updateCurrentSlugs(moveItem(currentSlugs, index, index + 1))
                      }
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-2 py-1 text-[13px] font-bold text-[#1d2327] hover:border-brand-green disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↓
                    </button>

                    <select
                      aria-label={t("Jump to position", "সরাসরি অবস্থান বাছুন")}
                      value={index}
                      onChange={(e) =>
                        updateCurrentSlugs(
                          moveItem(currentSlugs, index, Number(e.target.value))
                        )
                      }
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-1.5 py-1 text-[12.5px] font-semibold text-[#1d2327] outline-none focus:border-brand-green"
                    >
                      {currentSlugs.map((_, pos) => (
                        <option key={pos} value={pos}>
                          {t(`Pos ${pos + 1}`, `পজিশন ${fmtNum(pos + 1)}`)}
                        </option>
                      ))}
                    </select>

                    {mode === "homepage" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentSlugs(
                            currentSlugs.filter((s) => s !== slug)
                          )
                        }
                        className="cursor-pointer border border-[#c3c4c7] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#50575e] transition hover:border-brand-red hover:text-brand-red"
                      >
                        {t("Remove", "সরিয়ে নিন")}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pool of Other Published Articles (Homepage Mode) */}
      {mode === "homepage" && (
        <div className="border border-[#c3c4c7] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
            <h2 className="text-[14.5px] font-bold text-[#1d2327]">
              {t(
                `Add from Other Published Articles (${availablePool.length})`,
                `অন্যান্য প্রকাশিত সংবাদ থেকে যোগ করুন (${fmtNum(availablePool.length)})`
              )}
            </h2>
            <input
              type="search"
              value={searchPool}
              onChange={(e) => setSearchPool(e.target.value)}
              placeholder={t(
                "Search headline or category...",
                "শিরোনাম বা বিভাগ খুঁজুন..."
              )}
              className="w-full border border-[#8c8f94] bg-white px-2.5 py-1 text-[13.5px] outline-none focus:border-brand-green sm:w-[240px]"
            />
          </div>

          {availablePool.length === 0 ? (
            <div className="p-6 text-center text-[13.5px] text-[#50575e]">
              {t(
                "No additional published articles available to add.",
                "যোগ করার মতো অতিরিক্ত কোনো প্রকাশিত সংবাদ পাওয়া যায়নি।"
              )}
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {availablePool.slice(0, 40).map((article) => (
                <li
                  key={article.slug}
                  className="flex flex-col gap-3 px-4 py-2.5 hover:bg-[#f6f7f7] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="relative h-[44px] w-[70px] shrink-0 overflow-hidden bg-slate-200">
                      <Image
                        src={article.image}
                        alt={article.title}
                        fill
                        sizes="70px"
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold text-[#1d2327]">
                        {article.title}
                      </p>
                      <p className="text-[12px] text-[#50575e]">
                        {article.category}
                        {article.district ? ` • ${article.district}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrentSlugs([article.slug, ...currentSlugs])
                      }
                      className="cursor-pointer border border-brand-red bg-white px-2.5 py-1 text-[12px] font-bold text-brand-red transition hover:bg-brand-red hover:text-white"
                    >
                      {t("+ Set as Lead", "+ লিডে বসান")}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrentSlugs([...currentSlugs, article.slug])
                      }
                      className="cursor-pointer border border-brand-green bg-white px-2.5 py-1 text-[12px] font-bold text-brand-green transition hover:bg-brand-green hover:text-white"
                    >
                      {t("+ Add", "+ যোগ করুন")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
