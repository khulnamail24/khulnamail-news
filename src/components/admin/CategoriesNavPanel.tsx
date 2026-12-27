"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import { isTopNewsCategory } from "@/lib/adminConstants";
import type { NavPlacement } from "@/models/CategoryNav";

export interface ManagedCategoryNav {
  _id: string;
  name: string;
  slug: string;
  href: string;
  navPlacement: NavPlacement;
  showInEditor: boolean;
  order: number;
  isActive: boolean;
}

interface CategoryCounts {
  total: number;
  main: number;
  more: number;
  hidden: number;
}

interface CategoriesNavPanelProps {
  onUpdated: () => Promise<void>;
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

const PLACEMENT_META: Record<
  NavPlacement,
  { label: string; labelEn: string; badgeClass: string }
> = {
  main: {
    label: "মূল নেভবার",
    labelEn: "Main Navbar",
    badgeClass: "bg-brand-green text-white",
  },
  more: {
    label: "আরও ড্রপডাউন",
    labelEn: "More Dropdown",
    badgeClass: "bg-[#2271b1] text-white",
  },
  none: {
    label: "শুধু ক্যাটাগরি",
    labelEn: "Category Only",
    badgeClass: "bg-slate-200 text-slate-700",
  },
};

function moveArrayItem<T>(list: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export default function CategoriesNavPanel({
  onUpdated,
  onNotice,
  onUnauthorized,
}: CategoriesNavPanelProps) {
  const { lang, t, fmtNum } = useAdminLang();
  const [items, setItems] = useState<ManagedCategoryNav[]>([]);
  const [counts, setCounts] = useState<CategoryCounts>({
    total: 0,
    main: 0,
    more: 0,
    hidden: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filterPlacement, setFilterPlacement] = useState<"all" | NavPlacement>(
    "all"
  );

  // Reorder draft state
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Add / Edit form state
  const [editingItem, setEditingItem] = useState<ManagedCategoryNav | null>(
    null
  );
  const [name, setName] = useState("");
  const [href, setHref] = useState("");
  const [navPlacement, setNavPlacement] = useState<NavPlacement>("main");
  const [showInEditor, setShowInEditor] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories?status=all", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        items?: ManagedCategoryNav[];
        counts?: CategoryCounts;
        error?: string;
      };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t(
              "Failed to load categories.",
              "ক্যাটাগরি তালিকা লোড করা যায়নি।"
            )
        );
        return;
      }
      setItems(data.items ?? []);
      if (data.counts) setCounts(data.counts);
      setOrderDirty(false);
    } catch {
      onNotice(
        "error",
        t(
          "Lost connection to server.",
          "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।"
        )
      );
    } finally {
      setLoading(false);
    }
  }, [onNotice, onUnauthorized, t]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/categories?status=all", {
          cache: "no-store",
        });
        if (!active) return;
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const data = (await res.json()) as {
          items?: ManagedCategoryNav[];
          counts?: CategoryCounts;
        };
        if (res.ok) {
          setItems(data.items ?? []);
          if (data.counts) setCounts(data.counts);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [onUnauthorized]);

  function resetForm() {
    setEditingItem(null);
    setName("");
    setHref("");
    setNavPlacement("main");
    setShowInEditor(true);
    setIsActive(true);
  }

  function startEdit(item: ManagedCategoryNav) {
    setEditingItem(item);
    setName(item.name);
    setHref(item.href);
    setNavPlacement(item.navPlacement);
    setShowInEditor(item.showInEditor);
    setIsActive(item.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    if (!name.trim()) {
      onNotice(
        "error",
        t(
          "Please enter a category or menu name.",
          "অনুগ্রহ করে ক্যাটাগরি বা নেভবার মেনুর নাম লিখুন।"
        )
      );
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingItem
        ? `/api/categories/${editingItem._id}`
        : "/api/categories";
      const method = editingItem ? "PATCH" : "POST";

      const payload = {
        name: name.trim(),
        ...(href.trim() ? { href: href.trim() } : {}),
        navPlacement,
        showInEditor,
        isActive,
      };

      const res = await fetch(endpoint, {
        method,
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
          data.error || t("Failed to save item.", "সংরক্ষণ করা যায়নি।")
        );
        return;
      }

      onNotice(
        "success",
        editingItem
          ? t(
              "Category & navbar item updated!",
              "ক্যাটাগরি ও নেভবার আইটেম আপডেট হয়েছে!"
            )
          : t(
              "New category & navbar item added!",
              "নতুন ক্যাটাগরি ও নেভবার আইটেম যুক্ত হয়েছে!"
            )
      );
      resetForm();
      await Promise.all([loadCategories(), onUpdated()]);
    } catch {
      onNotice(
        "error",
        t(
          "Lost connection to server.",
          "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।"
        )
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickPatch(
    item: ManagedCategoryNav,
    updates: Partial<Pick<ManagedCategoryNav, "isActive" | "navPlacement">>,
    successMessage: string
  ) {
    setBusyId(item._id);
    try {
      const res = await fetch(`/api/categories/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice("error", t("Update failed.", "আপডেট করা যায়নি।"));
        return;
      }
      onNotice("success", successMessage);
      await Promise.all([loadCategories(), onUpdated()]);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: ManagedCategoryNav) {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to delete "${item.name}"? (Existing articles will not be deleted.)`,
        `আপনি কি নিশ্চিতভাবে "${item.name}" ক্যাটাগরি/মেনু আইটেমটি মুছে ফেলতে চান? (আগের সংবাদগুলো মুছবে না)`
      )
    );
    if (!confirmed) return;

    setBusyId(item._id);
    try {
      const res = await fetch(`/api/categories/${item._id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice("error", t("Failed to delete.", "মুছে ফেলা যায়নি।"));
        return;
      }
      if (editingItem?._id === item._id) resetForm();
      onNotice("success", t(`"${item.name}" deleted.`, `"${item.name}" মুছে ফেলা হয়েছে।`));
      await Promise.all([loadCategories(), onUpdated()]);
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveOrder() {
    setSavingOrder(true);
    try {
      const res = await fetch("/api/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: items.map((i) => i._id) }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice("error", t("Failed to save order.", "ক্রম সেভ করা যায়নি।"));
        return;
      }
      setOrderDirty(false);
      await onUpdated();
      onNotice(
        "success",
        t(
          "Navbar & category order saved!",
          "নেভবার ও ক্যাটাগরির ক্রম সফলভাবে সেভ হয়েছে!"
        )
      );
    } finally {
      setSavingOrder(false);
    }
  }

  const visibleItems = useMemo(() => {
    if (filterPlacement === "all") return items;
    return items.filter((item) => item.navPlacement === filterPlacement);
  }, [filterPlacement, items]);

  function moveFullListItem(itemId: string, targetId: string) {
    const fromIdx = items.findIndex((i) => i._id === itemId);
    const toIdx = items.findIndex((i) => i._id === targetId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
    setItems(moveArrayItem(items, fromIdx, toIdx));
    setOrderDirty(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#1d2327]">
            {t("Categories & Navbar", "ক্যাটাগরি ও নেভবার")}
          </h1>
          <p className="text-[13.5px] text-[#50575e]">
            {t(
              'Add new categories or menu items and arrange the Main Navbar & "More" dropdown — updates apply live to the site and post editor.',
              'নতুন বিভাগ বা মেনু যোগ করুন, মূল নেভবার ও "আরও" ড্রপডাউনের ক্রম সাজান — পরিবর্তন সরাসরি সাইট ও পোস্ট এডিটরে আপডেট হবে'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {orderDirty && (
            <span className="bg-amber-100 px-2.5 py-1 text-[12.5px] font-bold text-amber-800">
              {t("Unsaved order", "ক্রম সেভ হয়নি")}
            </span>
          )}
          <button
            type="button"
            disabled={!orderDirty || savingOrder}
            onClick={() => void handleSaveOrder()}
            className="cursor-pointer bg-brand-green px-4 py-2 text-[14px] font-bold text-white transition hover:bg-brand-green-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingOrder
              ? t("Saving...", "সেভ হচ্ছে...")
              : t("✓ Save Order", "✓ ক্রম সেভ করুন")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#c3c4c7] border-t-4 border-t-[#1d2327] bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Total Items", "মোট আইটেম")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-[#1d2327]">
            {fmtNum(counts.total)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-brand-green bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Main Navbar", "মূল নেভবার")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-green">
            {fmtNum(counts.main)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-[#2271b1] bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t('"More" Dropdown', '"আরও" ড্রপডাউন')}
          </p>
          <p className="mt-1 text-[26px] font-bold text-[#2271b1]">
            {fmtNum(counts.more)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-brand-red bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Hidden", "বন্ধ আছে")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-red">
            {fmtNum(counts.hidden)}
          </p>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex items-center justify-between border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {editingItem
              ? t(`Edit: ${editingItem.name}`, `এডিট করুন: ${editingItem.name}`)
              : t(
                  "+ Add New Category / Navbar Item",
                  "+ নতুন ক্যাটাগরি / নেভবার মেনু যোগ করুন"
                )}
          </h2>
          {editingItem && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-[13px] font-semibold text-brand-red hover:underline"
            >
              {t("Cancel Edit", "এডিট বাতিল করুন")}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="cat-name"
              className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
            >
              {t("Name (English or Bangla) *", "নাম (বাংলা বা ইংরেজি) *")}
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t(
                "e.g. অপরাধ, প্রবাস, কৃষি...",
                "যেমন: অপরাধ, প্রবাস, কৃষি..."
              )}
              className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14.5px] outline-none focus:border-brand-green"
            />
          </div>

          <div>
            <label
              htmlFor="cat-placement"
              className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
            >
              {t("Navbar Placement", "নেভবারে কোথায় দেখাবে")}
            </label>
            <select
              id="cat-placement"
              value={navPlacement}
              onChange={(e) => setNavPlacement(e.target.value as NavPlacement)}
              className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
            >
              <option value="main">
                {t("Main Navbar (Top Bar)", "মূল নেভবার (টপ বার)")}
              </option>
              <option value="more">
                {t("More Dropdown Menu", "আরও ড্রপডাউন মেনু")}
              </option>
              <option value="none">
                {t(
                  "Category Only (Hidden from Navbar)",
                  "শুধু ক্যাটাগরি (নেভবারে লুকানো)"
                )}
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="cat-href"
              className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
            >
              {t(
                "Link URL (leave blank to auto-generate)",
                "লিঙ্ক URL (খালি রাখলে অটো তৈরি হবে)"
              )}
            </label>
            <input
              id="cat-href"
              type="text"
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder={t(
                "/category/... or /#section",
                "/category/... বা /#section"
              )}
              className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
            />
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:col-span-2 lg:col-span-3">
            <label className="flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-[#1d2327]">
              <input
                type="checkbox"
                checked={showInEditor}
                onChange={(e) => setShowInEditor(e.target.checked)}
                className="h-4 w-4 accent-brand-green"
              />
              {t(
                'Show in post editor "Categories" list',
                'সংবাদ পোস্ট এডিটরের "বিভাগ নির্বাচন" লিস্টে দেখাবে'
              )}
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-[#1d2327]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-brand-green"
              />
              {t("Active (Visible on site)", "সক্রিয় (সাইটে দেখাবে)")}
            </label>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit()}
              className="ml-auto cursor-pointer bg-brand-green px-5 py-2 text-[14.5px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
            >
              {saving
                ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                : editingItem
                  ? t("Update", "আপডেট করুন")
                  : t("+ Add", "+ যোগ করুন")}
            </button>
          </div>
        </div>
      </div>

      {/* Placement Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: t("All", "সব") },
            { id: "main", label: t("Main Navbar", "মূল নেভবার") },
            { id: "more", label: t("More Dropdown", "আরও ড্রপডাউন") },
            { id: "none", label: t("Category Only", "শুধু ক্যাটাগরি") },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterPlacement(tab.id)}
            className={`cursor-pointer border px-3 py-1.5 text-[13.5px] font-bold transition ${
              filterPlacement === tab.id
                ? "border-brand-red bg-brand-red text-white"
                : "border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-green"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List with Drag & Drop */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[14.5px] font-bold text-[#1d2327]">
            {t("Items", "তালিকা")} ({fmtNum(visibleItems.length)})
          </h2>
          <span className="text-[12.5px] text-[#50575e]">
            {t(
              'Drag (⋮⋮) or use ↑/↓ to reorder, then click "✓ Save Order".',
              'টেনে (⋮⋮) বা ↑/↓ বাটন দিয়ে ক্রম সাজিয়ে "✓ ক্রম সেভ করুন" ক্লিক করুন'
            )}
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t("Loading...", "লোড হচ্ছে...")}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t(
              "No categories/menu items found for this filter.",
              "এই ফিল্টারে কোনো ক্যাটাগরি/মেনু পাওয়া যায়নি।"
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {visibleItems.map((item, idx) => {
              const meta =
                PLACEMENT_META[item.navPlacement] ?? PLACEMENT_META.main;
              const isBusy = busyId === item._id;
              const isDropTarget =
                dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;

              return (
                <li
                  key={item._id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) setDragOverIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== idx) {
                      const dragged = visibleItems[dragIndex];
                      if (dragged) moveFullListItem(dragged._id, item._id);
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
                      : !item.isActive
                        ? "bg-slate-50 opacity-75"
                        : "hover:bg-[#f6f7f7]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      title={t("Drag to reorder", "টেনে ক্রম পরিবর্তন করুন")}
                      className="cursor-grab select-none text-[18px] font-bold text-slate-400 active:cursor-grabbing"
                    >
                      ⋮⋮
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-bold text-[#1d2327]">
                          {item.name}
                        </span>
                        {isTopNewsCategory(item.name) && (
                          <span className="bg-brand-red px-2 py-0.5 text-[11px] font-bold text-white">
                            ★ Top 10
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                        >
                          {lang === "en" ? meta.labelEn : meta.label}
                        </span>
                        {!item.isActive && (
                          <span className="bg-brand-red/15 px-2 py-0.5 text-[11px] font-bold text-brand-red">
                            {t("Hidden", "বন্ধ")}
                          </span>
                        )}
                        {!item.showInEditor && (
                          <span className="bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {t("Menu Link", "মেনু লিঙ্ক")}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[12px] text-[#50575e]">
                        {item.href}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      title={t("Move up", "এক ধাপ উপরে")}
                      onClick={() => {
                        const prev = visibleItems[idx - 1];
                        if (prev) moveFullListItem(item._id, prev._id);
                      }}
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-2 py-1 text-[12.5px] font-bold disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === visibleItems.length - 1}
                      title={t("Move down", "এক ধাপ নিচে")}
                      onClick={() => {
                        const next = visibleItems[idx + 1];
                        if (next) moveFullListItem(item._id, next._id);
                      }}
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-2 py-1 text-[12.5px] font-bold disabled:opacity-40"
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void handleQuickPatch(
                          item,
                          {
                            navPlacement:
                              item.navPlacement === "main" ? "more" : "main",
                          },
                          item.navPlacement === "main"
                            ? t(
                                `"${item.name}" moved to More dropdown.`,
                                `"${item.name}" আরও ড্রপডাউনে সরানো হয়েছে।`
                              )
                            : t(
                                `"${item.name}" moved to Main Navbar.`,
                                `"${item.name}" মূল নেভবারে আনা হয়েছে।`
                              )
                        )
                      }
                      className="cursor-pointer border border-[#2271b1] bg-white px-2 py-1 text-[12px] font-semibold text-[#2271b1] hover:bg-[#2271b1] hover:text-white disabled:opacity-50"
                    >
                      {item.navPlacement === "main"
                        ? t("Move to More", "আরও-তে নিন")
                        : t("Move to Main", "মূল বারে আনুন")}
                    </button>

                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="cursor-pointer border border-brand-green bg-white px-2.5 py-1 text-[12px] font-semibold text-brand-green hover:bg-brand-green hover:text-white"
                    >
                      {t("Edit", "এডিট")}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void handleQuickPatch(
                          item,
                          { isActive: !item.isActive },
                          !item.isActive
                            ? t(`"${item.name}" activated.`, `"${item.name}" চালু করা হয়েছে।`)
                            : t(`"${item.name}" hidden.`, `"${item.name}" বন্ধ রাখা হয়েছে।`)
                        )
                      }
                      className="cursor-pointer border border-amber-600 bg-white px-2 py-1 text-[12px] font-semibold text-amber-700 hover:bg-amber-600 hover:text-white disabled:opacity-50"
                    >
                      {item.isActive ? t("Hide", "বন্ধ") : t("Show", "চালু")}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(item)}
                      className="cursor-pointer border border-brand-red bg-white px-2.5 py-1 text-[12px] font-semibold text-brand-red hover:bg-brand-red hover:text-white disabled:opacity-50"
                    >
                      {t("Delete", "মুছুন")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
