"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import { AD_SLOTS, getAdSlotMeta, type AdSlotKey } from "@/lib/adSlots";
import { uploadImageSmart } from "@/lib/clientUpload";

interface AdminAd {
  _id: string;
  title: string;
  slot: AdSlotKey;
  image: string;
  imageFileId?: string;
  linkUrl?: string;
  altText?: string;
  isActive: boolean;
  order: number;
  createdAt?: string;
}

interface AdCounts {
  total: number;
  active: number;
  inactive: number;
}

interface AdsManagerPanelProps {
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

export default function AdsManagerPanel({
  onNotice,
  onUnauthorized,
}: AdsManagerPanelProps) {
  const { lang, t, fmtNum } = useAdminLang();
  const [ads, setAds] = useState<AdminAd[]>([]);
  const [counts, setCounts] = useState<AdCounts>({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [loading, setLoading] = useState(true);
  const [slotFilter, setSlotFilter] = useState<string>("all");

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slot, setSlot] = useState<AdSlotKey>("home-sidebar-1");
  const [linkUrl, setLinkUrl] = useState("");
  const [image, setImage] = useState("");
  const [imageFileId, setImageFileId] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAds = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ads?status=all", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        ads?: AdminAd[];
        counts?: AdCounts;
        error?: string;
      };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t("Failed to load advertisements.", "বিজ্ঞাপনের তালিকা লোড করা যায়নি।")
        );
        return;
      }
      setAds(data.ads ?? []);
      if (data.counts) setCounts(data.counts);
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
        const res = await fetch("/api/ads?status=all", { cache: "no-store" });
        if (!active) return;
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const data = (await res.json()) as {
          ads?: AdminAd[];
          counts?: AdCounts;
        };
        if (res.ok) {
          setAds(data.ads ?? []);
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
    setEditingId(null);
    setTitle("");
    setSlot("home-sidebar-1");
    setLinkUrl("");
    setImage("");
    setImageFileId("");
    setIsActive(true);
  }

  function startEdit(ad: AdminAd) {
    setEditingId(ad._id);
    setTitle(ad.title);
    setSlot(ad.slot);
    setLinkUrl(ad.linkUrl || "");
    setImage(ad.image);
    setImageFileId(ad.imageFileId || "");
    setIsActive(ad.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleBannerUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const result = await uploadImageSmart(file, "/khulnamail/ads");
      if (!result.ok) {
        if (result.unauthorized) {
          onUnauthorized();
          return;
        }
        onNotice("error", result.error);
        return;
      }
      setImage(result.data.url);
      setImageFileId(result.data.fileId);
      onNotice(
        "success",
        t(
          "Ad banner uploaded to ImageKit!",
          "বিজ্ঞাপনের ব্যানার ImageKit-এ আপলোড হয়েছে!"
        )
      );
    } catch {
      onNotice(
        "error",
        t(
          "Server error while uploading image.",
          "ছবি আপলোডের সময় সার্ভার ত্রুটি ঘটেছে।"
        )
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    void handleBannerUpload(event.dataTransfer.files?.[0]);
  }

  async function handleSubmit() {
    if (!title.trim()) {
      onNotice(
        "error",
        t(
          "Please enter the ad name / title.",
          "অনুগ্রহ করে বিজ্ঞাপনের নাম/শিরোনাম লিখুন।"
        )
      );
      return;
    }
    if (!image.trim()) {
      onNotice(
        "error",
        t(
          "Please upload a banner image for the ad.",
          "অনুগ্রহ করে বিজ্ঞাপনের ব্যানার ছবি আপলোড করুন।"
        )
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slot,
        image: image.trim(),
        imageFileId: imageFileId.trim() || null,
        linkUrl: linkUrl.trim() || null,
        isActive,
      };

      const endpoint = editingId ? `/api/ads/${editingId}` : "/api/ads";
      const method = editingId ? "PATCH" : "POST";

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
          data.error ||
            t("Failed to save advertisement.", "বিজ্ঞাপন সংরক্ষণ করা যায়নি।")
        );
        return;
      }

      onNotice(
        "success",
        editingId
          ? t(
              "Advertisement updated successfully!",
              "বিজ্ঞাপনটি সফলভাবে আপডেট হয়েছে!"
            )
          : t(
              "New advertisement added successfully!",
              "নতুন বিজ্ঞাপনটি সফলভাবে যুক্ত হয়েছে!"
            )
      );
      resetForm();
      await loadAds();
    } catch {
      onNotice(
        "error",
        t(
          "Server error while saving advertisement.",
          "বিজ্ঞাপন সংরক্ষণের সময় সার্ভার ত্রুটি ঘটেছে।"
        )
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(ad: AdminAd) {
    setBusyId(ad._id);
    try {
      const res = await fetch(`/api/ads/${ad._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !ad.isActive }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice(
          "error",
          t(
            "Failed to change ad status.",
            "বিজ্ঞাপনের অবস্থা পরিবর্তন করা যায়নি।"
          )
        );
        return;
      }
      onNotice(
        "success",
        !ad.isActive
          ? t("Advertisement activated.", "বিজ্ঞাপনটি চালু করা হয়েছে।")
          : t("Advertisement paused.", "বিজ্ঞাপনটি বন্ধ রাখা হয়েছে।")
      );
      await loadAds();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(ad: AdminAd) {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to delete the ad "${ad.title}"?`,
        `আপনি কি নিশ্চিতভাবে "${ad.title}" বিজ্ঞাপনটি মুছে ফেলতে চান?`
      )
    );
    if (!confirmed) return;

    setBusyId(ad._id);
    try {
      const res = await fetch(`/api/ads/${ad._id}`, { method: "DELETE" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotice(
          "error",
          data.error ||
            t("Failed to delete advertisement.", "বিজ্ঞাপনটি মুছে ফেলা যায়নি।")
        );
        return;
      }
      if (editingId === ad._id) resetForm();
      onNotice(
        "success",
        t(
          "Advertisement deleted successfully.",
          "বিজ্ঞাপনটি সফলভাবে মুছে ফেলা হয়েছে।"
        )
      );
      await loadAds();
    } finally {
      setBusyId(null);
    }
  }

  const visibleAds =
    slotFilter === "all" ? ads : ads.filter((ad) => ad.slot === slotFilter);
  const selectedSlotMeta = getAdSlotMeta(slot);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-[24px] font-bold text-[#1d2327]">
          {t("Advertisement Manager", "বিজ্ঞাপন ব্যবস্থাপনা")}
        </h1>
        <p className="text-[13.5px] text-[#50575e]">
          {t(
            "Add, edit, pause/activate, and delete banner ads across homepage and article pages.",
            "হোমপেজ ও সংবাদের বিস্তারিত পেজের যেকোনো পজিশনে ব্যানার বিজ্ঞাপন যোগ, এডিট, বন্ধ/চালু ও মুছে ফেলুন"
          )}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="border border-[#c3c4c7] border-t-4 border-t-[#1d2327] bg-white p-4">
          <p className="text-[13px] font-semibold text-[#50575e]">
            {t("Total Ads", "মোট বিজ্ঞাপন")}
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
            {t("Inactive", "বন্ধ আছে")}
          </p>
          <p className="mt-1 text-[26px] font-bold text-brand-red">
            {fmtNum(counts.inactive)}
          </p>
        </div>
      </div>

      {/* Add / Edit Ad Form */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex items-center justify-between border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {editingId
              ? t("Edit Advertisement", "বিজ্ঞাপন এডিট করুন")
              : t("+ Add New Advertisement", "+ নতুন বিজ্ঞাপন যোগ করুন")}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-[13px] font-semibold text-brand-red hover:underline"
            >
              {t("Cancel Edit", "এডিট বাতিল করুন")}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="ad-title"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Ad Name / Sponsor *", "বিজ্ঞাপনের নাম / প্রতিষ্ঠান *")}
              </label>
              <input
                id="ad-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t(
                  "e.g. Khulna City Market Eid Offer",
                  "যেমন: খুলনা সিটি মার্কেট ঈদ অফার"
                )}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14.5px] outline-none focus:border-brand-green"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ad-slot"
                  className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
                >
                  {t("Placement (Slot) *", "কোথায় দেখাবে (পজিশন) *")}
                </label>
                <select
                  id="ad-slot"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value as AdSlotKey)}
                  className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
                >
                  {AD_SLOTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {lang === "en"
                        ? `${s.labelEn} (${s.sizeHintEn})`
                        : `${s.label} (${s.sizeHint})`}
                    </option>
                  ))}
                </select>
                {selectedSlotMeta && (
                  <p className="mt-1 text-[12px] text-[#50575e]">
                    {lang === "en"
                      ? selectedSlotMeta.descriptionEn
                      : selectedSlotMeta.description}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ad-status"
                  className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
                >
                  {t("Status", "অবস্থা")}
                </label>
                <select
                  id="ad-status"
                  value={isActive ? "active" : "inactive"}
                  onChange={(e) => setIsActive(e.target.value === "active")}
                  className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
                >
                  <option value="active">
                    {t("Active (Visible on site)", "সক্রিয় (সাইটে দেখাবে)")}
                  </option>
                  <option value="inactive">
                    {t("Inactive (Hidden)", "বন্ধ (লুকানো থাকবে)")}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ad-link"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Click Link URL (Optional)", "ক্লিক লিঙ্ক URL (ঐচ্ছিক)")}
              </label>
              <input
                id="ad-link"
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              />
            </div>

            <div className="pt-1">
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void handleSubmit()}
                className="cursor-pointer bg-brand-green px-5 py-2.5 text-[14.5px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
              >
                {saving
                  ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                  : editingId
                    ? t("Update Advertisement", "বিজ্ঞাপন আপডেট করুন")
                    : t("+ Add Advertisement", "+ বিজ্ঞাপন যোগ করুন")}
              </button>
            </div>
          </div>

          {/* Right: Banner Uploader */}
          <div className="space-y-2.5">
            <label className="block text-[13.5px] font-semibold text-[#1d2327]">
              {t("Banner Image *", "ব্যানার ছবি *")}{" "}
              {selectedSlotMeta && (
                <span className="font-normal text-[#50575e]">
                  (
                  {lang === "en"
                    ? selectedSlotMeta.sizeHintEn
                    : selectedSlotMeta.sizeHint}
                  )
                </span>
              )}
            </label>

            {image ? (
              <div className="space-y-2">
                <div className="relative w-full overflow-hidden border border-slate-200 bg-slate-100">
                  <Image
                    src={image}
                    alt={title || t("Ad banner", "বিজ্ঞাপন ব্যানার")}
                    width={600}
                    height={300}
                    className="block h-auto w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer font-semibold text-brand-green hover:underline"
                  >
                    {t("Change Image", "ছবি পরিবর্তন করুন")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImage("");
                      setImageFileId("");
                    }}
                    className="cursor-pointer font-semibold text-brand-red hover:underline"
                  >
                    {t("Remove Image", "ছবি সরান")}
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex min-h-[168px] cursor-pointer flex-col items-center justify-center border-2 border-dashed px-4 py-6 text-center transition ${
                  dragActive
                    ? "border-brand-green bg-emerald-50"
                    : "border-[#c3c4c7] bg-[#f6f7f7] hover:border-brand-green"
                }`}
              >
                <span className="text-[26px]">🖼️</span>
                <p className="mt-1.5 text-[13.5px] font-bold text-[#1d2327]">
                  {uploading
                    ? t("Uploading to ImageKit...", "ImageKit-এ আপলোড হচ্ছে...")
                    : t(
                        "Drag banner image or click to upload",
                        "ব্যানার ছবি ড্র্যাগ করুন বা ক্লিক করুন"
                      )}
                </p>
                <p className="mt-0.5 text-[12px] text-[#50575e]">
                  {t(
                    "JPG, PNG, WebP, GIF (max 10 MB)",
                    "JPG, PNG, WebP, GIF (সর্বোচ্চ ১০ MB)"
                  )}
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleBannerUpload(e.target.files?.[0])}
            />
          </div>
        </div>
      </div>

      {/* Ads List */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {t("All Ads", "সব বিজ্ঞাপন")} ({fmtNum(visibleAds.length)})
          </h2>
          <select
            aria-label={t("Filter by slot", "পজিশন ফিল্টার")}
            value={slotFilter}
            onChange={(e) => setSlotFilter(e.target.value)}
            className="border border-[#8c8f94] bg-white px-2.5 py-1 text-[13.5px] outline-none focus:border-brand-green"
          >
            <option value="all">{t("All Placements", "সব পজিশন")}</option>
            {AD_SLOTS.map((s) => (
              <option key={s.key} value={s.key}>
                {lang === "en" ? s.labelEn : s.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t("Loading advertisements...", "বিজ্ঞাপনের তালিকা লোড হচ্ছে...")}
          </div>
        ) : visibleAds.length === 0 ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t(
              "No advertisements added yet. Use the form above to add your first ad.",
              "এখনো কোনো বিজ্ঞাপন যোগ করা হয়নি। উপরের ফর্ম থেকে আপনার প্রথম বিজ্ঞাপন যোগ করুন।"
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {visibleAds.map((ad) => {
              const meta = getAdSlotMeta(ad.slot);
              const isBusy = busyId === ad._id;
              return (
                <div
                  key={ad._id}
                  className="flex flex-col gap-4 p-4 hover:bg-[#f6f7f7] sm:flex-row sm:items-center"
                >
                  <div className="relative h-[68px] w-[140px] shrink-0 overflow-hidden border border-slate-200 bg-slate-100">
                    <Image
                      src={ad.image}
                      alt={ad.title}
                      fill
                      sizes="140px"
                      className="object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[11.5px] font-bold ${
                          ad.isActive
                            ? "bg-emerald-100 text-brand-green-deep"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {ad.isActive
                          ? t("Active", "সক্রিয়")
                          : t("Inactive", "বন্ধ")}
                      </span>
                      <span className="bg-[#1d2327] px-2 py-0.5 text-[11.5px] font-semibold text-white">
                        {meta
                          ? lang === "en"
                            ? `${meta.labelEn} (${meta.sizeHintEn})`
                            : `${meta.label} (${meta.sizeHint})`
                          : ad.slot}
                      </span>
                    </div>

                    <p className="truncate text-[15px] font-bold text-[#1d2327]">
                      {ad.title}
                    </p>

                    {ad.linkUrl && (
                      <p className="truncate text-[12.5px] text-[#2271b1]">
                        {ad.linkUrl}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(ad)}
                      className="cursor-pointer border border-brand-green bg-white px-2.5 py-1 text-[12.5px] font-semibold text-brand-green hover:bg-brand-green hover:text-white"
                    >
                      {t("Edit", "এডিট")}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleActive(ad)}
                      className="cursor-pointer border border-amber-600 bg-white px-2.5 py-1 text-[12.5px] font-semibold text-amber-700 hover:bg-amber-600 hover:text-white disabled:opacity-50"
                    >
                      {ad.isActive
                        ? t("Pause", "বন্ধ করুন")
                        : t("Activate", "চালু করুন")}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(ad)}
                      className="cursor-pointer border border-brand-red bg-white px-2.5 py-1 text-[12.5px] font-semibold text-brand-red hover:bg-brand-red hover:text-white disabled:opacity-50"
                    >
                      {isBusy
                        ? t("Deleting...", "মুছছে...")
                        : t("Delete", "মুছুন")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
