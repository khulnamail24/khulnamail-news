"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import { parseJsonSafe } from "@/lib/clientUpload";

interface ManagedHeadline {
  _id: string;
  title: string;
  href?: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
}

interface HeadlineCounts {
  total: number;
  active: number;
  inactive: number;
}

interface ArticlePickerOption {
  slug: string;
  title: string;
  category: string;
  isPublished: boolean;
}

interface HeadlinesManagerPanelProps {
  articles: ArticlePickerOption[];
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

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

export default function HeadlinesManagerPanel({
  articles,
  onNotice,
  onUnauthorized,
}: HeadlinesManagerPanelProps) {
  const { t, fmtNum } = useAdminLang();
  const [items, setItems] = useState<ManagedHeadline[]>([]);
  const [counts, setCounts] = useState<HeadlineCounts>({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Form state
  const [editingItem, setEditingItem] = useState<ManagedHeadline | null>(null);
  const [title, setTitle] = useState("");
  const [href, setHref] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  // Drag & reorder state
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.isPublished),
    [articles]
  );

  const loadHeadlines = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/headlines?status=all", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = await parseJsonSafe<{
        items?: ManagedHeadline[];
        counts?: HeadlineCounts;
        error?: string;
      }>(res);
      if (!res.ok) {
        onNotice(
          "error",
          data?.error ||
            t("Failed to load headlines.", "শিরোনামের তালিকা লোড করা যায়নি।")
        );
        return;
      }
      setItems(data?.items ?? []);
      if (data?.counts) setCounts(data.counts);
      setOrderDirty(false);
    } catch {
      onNotice(
        "error",
        t("Lost connection to server.", "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।")
      );
    } finally {
      setLoading(false);
    }
  }, [onNotice, onUnauthorized, t]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/headlines?status=all", {
          cache: "no-store",
        });
        if (!active) return;
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const data = await parseJsonSafe<{
          items?: ManagedHeadline[];
          counts?: HeadlineCounts;
        }>(res);
        if (res.ok && data) {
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
    setTitle("");
    setHref("");
    setIsActive(true);
  }

  function startEdit(item: ManagedHeadline) {
    setEditingItem(item);
    setTitle(item.title);
    setHref(item.href || "");
    setIsActive(item.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePickArticle(slug: string) {
    if (!slug) return;
    const found = publishedArticles.find((a) => a.slug === slug);
    if (!found) return;
    setTitle(found.title);
    setHref(`/news/${encodeURIComponent(found.slug)}`);
  }

  async function handleSubmit() {
    if (!title.trim()) {
      onNotice(
        "error",
        t("Please enter a headline.", "অনুগ্রহ করে শিরোনাম লিখুন।")
      );
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingItem
        ? `/api/headlines/${editingItem._id}`
        : "/api/headlines";
      const method = editingItem ? "PATCH" : "POST";

      const payload = {
        title: title.trim(),
        href: href.trim() || null,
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

      const data = await parseJsonSafe<{ error?: string }>(res);
      if (!res.ok) {
        onNotice(
          "error",
          data?.error ||
            t("Failed to save headline.", "শিরোনাম সংরক্ষণ করা যায়নি।")
        );
        return;
      }

      onNotice(
        "success",
        editingItem
          ? t(
              "Headline updated successfully!",
              "শিরোনামটি সফলভাবে আপডেট হয়েছে!"
            )
          : t(
              "New headline added to the ticker bar!",
              "নতুন শিরোনামটি স্ক্রলিং বারে যুক্ত হয়েছে!"
            )
      );
      resetForm();
      await loadHeadlines();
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

  async function handleToggleActive(item: ManagedHeadline) {
    setBusyId(item._id);
    try {
      const res = await fetch(`/api/headlines/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice(
          "error",
          t(
            "Failed to change headline status.",
            "শিরোনামের অবস্থা পরিবর্তন করা যায়নি।"
          )
        );
        return;
      }
      onNotice(
        "success",
        !item.isActive
          ? t("Headline activated.", "শিরোনামটি চালু করা হয়েছে।")
          : t("Headline paused.", "শিরোনামটি বন্ধ রাখা হয়েছে।")
      );
      await loadHeadlines();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: ManagedHeadline) {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to delete "${item.title}"?`,
        `আপনি কি নিশ্চিতভাবে "${item.title}" শিরোনামটি মুছে ফেলতে চান?`
      )
    );
    if (!confirmed) return;

    setBusyId(item._id);
    try {
      const res = await fetch(`/api/headlines/${item._id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice(
          "error",
          t("Failed to delete headline.", "শিরোনামটি মুছে ফেলা যায়নি।")
        );
        return;
      }
      if (editingItem?._id === item._id) resetForm();
      onNotice(
        "success",
        t("Headline deleted.", "শিরোনামটি সফলভাবে মুছে ফেলা হয়েছে।")
      );
      await loadHeadlines();
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveOrder() {
    setSavingOrder(true);
    try {
      const res = await fetch("/api/headlines", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: items.map((i) => i._id) }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice(
          "error",
          t("Failed to save order.", "ক্রম সংরক্ষণ করা যায়নি।")
        );
        return;
      }
      setOrderDirty(false);
      onNotice(
        "success",
        t("Headline order saved!", "শিরোনামের ক্রম সফলভাবে সেভ হয়েছে!")
      );
    } finally {
      setSavingOrder(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#1d2327]">
            {t("Headlines (Ticker Bar)", "শিরোনাম (স্ক্রলিং বার)")}
          </h1>
          <p className="text-[13.5px] text-[#50575e]">
            {t(
              "Add, edit, pause, reorder, or delete the breaking headlines shown in the bottom scrolling bar.",
              "ওয়েবসাইটের নিচের ফিক্সড 'শিরোনাম' স্ক্রলিং বারে কোন খবরগুলো ঘুরবে তা যোগ, এডিট, বন্ধ/চালু, ক্রম পরিবর্তন ও ডিলিট করুন"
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

      {/* Mode Explanation Banner */}
      <div className="border border-brand-green/40 border-l-4 border-l-brand-green bg-[#f3faf3] px-4 py-3 text-[13.5px] text-[#1d2327]">
        {counts.active > 0 ? (
          <p>
            <strong className="text-brand-green-deep">
              {t("Live Custom Mode:", "কাস্টম শিরোনাম চালু আছে:")}
            </strong>{" "}
            {t(
              `The bottom ticker bar is currently showing your ${counts.active} active custom headline(s) in the exact order below.`,
              `ওয়েবসাইটের নিচের শিরোনাম বারে এখন আপনার দেওয়া সক্রিয় ${fmtNum(counts.active)}টি শিরোনাম নিচের ক্রম অনুযায়ী দেখাচ্ছে।`
            )}
          </p>
        ) : (
          <p>
            <strong className="text-[#1d2327]">
              {t("Auto Fallback Mode:", "অটো মোড চালু আছে:")}
            </strong>{" "}
            {t(
              "No active custom headlines yet — the ticker bar automatically shows your latest published news. Add a headline below to take full manual control.",
              "এখনো কোনো সক্রিয় কাস্টম শিরোনাম যোগ করা হয়নি — তাই বারে অটোমেটিক সর্বশেষ সংবাদ দেখাচ্ছে। নিচের ফর্ম থেকে শিরোনাম যোগ করলেই আপনার নির্বাচিত শিরোনাম দেখাবে।"
            )}
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border border-[#c3c4c7] border-t-4 border-t-[#1d2327] bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Total Headlines", "মোট শিরোনাম")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-[#1d2327]">
            {fmtNum(counts.total)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-brand-green bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Active", "সক্রিয় (চালু)")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-green">
            {fmtNum(counts.active)}
          </p>
        </div>
        <div className="border border-[#c3c4c7] border-t-4 border-t-brand-red bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Paused", "বন্ধ আছে")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-red">
            {fmtNum(counts.inactive)}
          </p>
        </div>
      </div>

      {/* Add / Edit Headline Form */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex items-center justify-between border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {editingItem
              ? t("Edit Headline", "শিরোনাম এডিট করুন")
              : t("+ Add Breaking Headline", "+ নতুন শিরোনাম যোগ করুন")}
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

        <div className="space-y-4 p-4">
          {publishedArticles.length > 0 && (
            <div>
              <label
                htmlFor="headline-picker"
                className="mb-1 block text-[13px] font-semibold text-[#50575e]"
              >
                {t(
                  "Quick Pick from Published Posts (Optional)",
                  "প্রকাশিত সংবাদ থেকে সরাসরি বাছুন (ঐচ্ছিক)"
                )}
              </label>
              <select
                id="headline-picker"
                defaultValue=""
                onChange={(e) => {
                  handlePickArticle(e.target.value);
                  e.target.value = "";
                }}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              >
                <option value="">
                  {t(
                    "— Select a published article to auto-fill —",
                    "— একটি প্রকাশিত সংবাদ বাছাই করুন —"
                  )}
                </option>
                {publishedArticles.slice(0, 60).map((art) => (
                  <option key={art.slug} value={art.slug}>
                    [{art.category}] {art.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="headline-title"
              className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
            >
              {t("Headline Text *", "শিরোনাম লেখা *")}
            </label>
            <input
              id="headline-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t(
                "Write breaking headline here...",
                "ব্রেকিং শিরোনাম এখানে লিখুন..."
              )}
              className="w-full border border-[#8c8f94] bg-white px-3 py-2.5 text-[15px] font-semibold outline-none focus:border-brand-green"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
            <div>
              <label
                htmlFor="headline-href"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Link URL (Optional)", "ক্লিক লিঙ্ক URL (ঐচ্ছিক)")}
              </label>
              <input
                id="headline-href"
                type="text"
                value={href}
                onChange={(e) => setHref(e.target.value)}
                placeholder="/news/... or https://..."
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="headline-status"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Status", "অবস্থা")}
              </label>
              <select
                id="headline-status"
                value={isActive ? "active" : "inactive"}
                onChange={(e) => setIsActive(e.target.value === "active")}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              >
                <option value="active">
                  {t("Active (Show in bar)", "সক্রিয় (বারে দেখাবে)")}
                </option>
                <option value="inactive">
                  {t("Paused (Hidden)", "বন্ধ (লুকানো থাকবে)")}
                </option>
              </select>
            </div>
          </div>

          <div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit()}
              className="cursor-pointer bg-brand-green px-5 py-2.5 text-[14.5px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
            >
              {saving
                ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                : editingItem
                  ? t("Update Headline", "শিরোনাম আপডেট করুন")
                  : t("+ Add Headline", "+ শিরোনাম যোগ করুন")}
            </button>
          </div>
        </div>
      </div>

      {/* Headlines List with Drag & Drop */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {t("All Headlines", "সব শিরোনাম")} ({fmtNum(items.length)})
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
            {t("Loading headlines...", "শিরোনাম লোড হচ্ছে...")}
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t(
              "No custom headlines yet. Add your first breaking headline above.",
              "এখনো কোনো কাস্টম শিরোনাম যোগ করা হয়নি। উপরের ফর্ম থেকে প্রথম শিরোনাম যোগ করুন।"
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {items.map((item, idx) => {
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
                      setItems((prev) => moveArrayItem(prev, dragIndex, idx));
                      setOrderDirty(true);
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

                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 bg-brand-red"
                      aria-hidden="true"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 text-[11px] font-bold ${
                            item.isActive
                              ? "bg-emerald-100 text-brand-green-deep"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {item.isActive
                            ? t("Active", "সক্রিয়")
                            : t("Paused", "বন্ধ")}
                        </span>
                        <span className="text-[11.5px] font-semibold text-[#50575e]">
                          #{fmtNum(idx + 1)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[14.5px] font-bold text-[#1d2327]">
                        {item.title}
                      </p>
                      {item.href && (
                        <p className="mt-0.5 truncate font-mono text-[12px] text-[#2271b1]">
                          {item.href}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      title={t("Move up", "এক ধাপ উপরে")}
                      onClick={() => {
                        setItems((prev) => moveArrayItem(prev, idx, idx - 1));
                        setOrderDirty(true);
                      }}
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-2 py-1 text-[12.5px] font-bold disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      title={t("Move down", "এক ধাপ নিচে")}
                      onClick={() => {
                        setItems((prev) => moveArrayItem(prev, idx, idx + 1));
                        setOrderDirty(true);
                      }}
                      className="cursor-pointer border border-[#c3c4c7] bg-white px-2 py-1 text-[12.5px] font-bold disabled:opacity-40"
                    >
                      ↓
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
                      onClick={() => void handleToggleActive(item)}
                      className="cursor-pointer border border-amber-600 bg-white px-2.5 py-1 text-[12px] font-semibold text-amber-700 hover:bg-amber-600 hover:text-white disabled:opacity-50"
                    >
                      {item.isActive
                        ? t("Pause", "বন্ধ")
                        : t("Activate", "চালু")}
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
