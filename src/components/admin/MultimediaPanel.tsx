"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { MediaPostType } from "@/models/MediaPost";

interface MediaPhotoItem {
  src: string;
  fileId?: string;
  caption: string;
  alt: string;
}

interface AdminMediaPost {
  _id: string;
  type: MediaPostType;
  title: string;
  channelName: string;
  thumbnail: string;
  thumbnailFileId?: string;
  caption?: string;
  youtubeUrl?: string;
  youtubeId?: string;
  isFeatured: boolean;
  photos: MediaPhotoItem[];
  isPublished: boolean;
  createdAt?: string;
}

interface MediaPostCounts {
  total: number;
  short: number;
  photo: number;
  video: number;
}

interface MultimediaPanelProps {
  activeType: MediaPostType;
  onChangeType: (next: MediaPostType) => void;
  onNotice: (type: "success" | "error", text: string) => void;
  onUnauthorized: () => void;
}

const TYPE_META: Record<
  MediaPostType,
  { title: string; subtitle: string; addLabel: string; folder: string }
> = {
  short: {
    title: "শর্টস (Shorts)",
    subtitle:
      "YouTube Shorts লিঙ্ক অথবা কাস্টম ৯:১৬ থাম্বনেইলসহ শর্টস ভিডিও যোগ, এডিট ও ডিলিট করুন",
    addLabel: "+ নতুন শর্টস যোগ করুন",
    folder: "/khulnamail/shorts",
  },
  photo: {
    title: "ফটো গ্যালারি (অ্যালবাম)",
    subtitle:
      "একাধিক ছবিসহ ফটো অ্যালবাম তৈরি করুন, প্রতিটি ছবির ক্যাপশন লিখুন ও ক্রম সাজান",
    addLabel: "+ নতুন ফটো অ্যালবাম যোগ করুন",
    folder: "/khulnamail/photos",
  },
  video: {
    title: "ভিডিও (Videos)",
    subtitle:
      "YouTube ভিডিও লিঙ্ক যুক্ত করুন (থাম্বনেইল অটোমেটিক লোড হবে অথবা কাস্টম থাম্বনেইল দিন)",
    addLabel: "+ নতুন ভিডিও যোগ করুন",
    folder: "/khulnamail/videos",
  },
};

function toBengaliNumber(num: number): string {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export default function MultimediaPanel({
  activeType,
  onChangeType,
  onNotice,
  onUnauthorized,
}: MultimediaPanelProps) {
  const [items, setItems] = useState<AdminMediaPost[]>([]);
  const [counts, setCounts] = useState<MediaPostCounts>({
    total: 0,
    short: 0,
    photo: 0,
    video: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [channelName, setChannelName] = useState("খুলনা মেইল");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [thumbnailFileId, setThumbnailFileId] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [photos, setPhotos] = useState<MediaPhotoItem[]>([]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const multiPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const detectedYouTubeId = useMemo(
    () => extractYouTubeId(youtubeUrl),
    [youtubeUrl]
  );

  const effectivePreviewThumb = useMemo(() => {
    if (thumbnail) return thumbnail;
    if (detectedYouTubeId) return getYouTubeThumbnailUrl(detectedYouTubeId);
    return "";
  }, [detectedYouTubeId, thumbnail]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/media-posts?status=all", {
        cache: "no-store",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as {
        items?: AdminMediaPost[];
        counts?: MediaPostCounts;
        error?: string;
      };
      if (!res.ok) {
        onNotice("error", data.error || "তালিকা লোড করা যায়নি।");
        return;
      }
      setItems(data.items ?? []);
      if (data.counts) setCounts(data.counts);
    } catch {
      onNotice("error", "সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে।");
    } finally {
      setLoading(false);
    }
  }, [onNotice, onUnauthorized]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/media-posts?status=all", {
          cache: "no-store",
        });
        if (!active) return;
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const data = (await res.json()) as {
          items?: AdminMediaPost[];
          counts?: MediaPostCounts;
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
    setEditingId(null);
    setTitle("");
    setChannelName("খুলনা মেইল");
    setYoutubeUrl("");
    setCaption("");
    setThumbnail("");
    setThumbnailFileId("");
    setIsFeatured(true);
    setIsPublished(true);
    setPhotos([]);
  }

  function switchType(next: MediaPostType) {
    resetForm();
    onChangeType(next);
  }

  function startEdit(item: AdminMediaPost) {
    if (item.type !== activeType) {
      onChangeType(item.type);
    }
    setEditingId(item._id);
    setTitle(item.title);
    setChannelName(item.channelName || "খুলনা মেইল");
    setYoutubeUrl(item.youtubeUrl || "");
    setCaption(item.caption || "");
    setThumbnail(item.thumbnail || "");
    setThumbnailFileId(item.thumbnailFileId || "");
    setIsFeatured(Boolean(item.isFeatured));
    setIsPublished(item.isPublished);
    setPhotos(Array.isArray(item.photos) ? item.photos : []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadSingleImage(
    file: File,
    folder: string
  ): Promise<{ url: string; fileId: string } | null> {
    if (!file.type.startsWith("image/")) {
      onNotice("error", "শুধুমাত্র ইমেজ ফাইল (JPG, PNG, WebP) আপলোড করা যাবে।");
      return null;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.status === 401) {
      onUnauthorized();
      return null;
    }
    const data = (await res.json()) as {
      url?: string;
      fileId?: string;
      error?: string;
    };
    if (!res.ok || !data.url) {
      onNotice("error", data.error || "ছবি আপলোড ব্যর্থ হয়েছে।");
      return null;
    }
    return { url: data.url, fileId: data.fileId || "" };
  }

  async function handleThumbnailUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadSingleImage(
        file,
        TYPE_META[activeType].folder
      );
      if (uploaded) {
        setThumbnail(uploaded.url);
        setThumbnailFileId(uploaded.fileId);
        onNotice("success", "থাম্বনেইল ছবিটি ImageKit-এ আপলোড হয়েছে!");
      }
    } finally {
      setUploading(false);
      if (thumbInputRef.current) thumbInputRef.current.value = "";
    }
  }

  async function handleMultiPhotoUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      const added: MediaPhotoItem[] = [];
      for (const file of Array.from(fileList)) {
        const uploaded = await uploadSingleImage(file, "/khulnamail/photos");
        if (uploaded) {
          added.push({
            src: uploaded.url,
            fileId: uploaded.fileId || undefined,
            caption: title.trim()
              ? `${title.trim()} — ছবি: খুলনা মেইল`
              : "ছবি: খুলনা মেইল",
            alt: title.trim() || file.name,
          });
        }
      }
      if (added.length > 0) {
        setPhotos((prev) => [...prev, ...added]);
        onNotice(
          "success",
          `${toBengaliNumber(added.length)}টি ছবি অ্যালবামে যুক্ত হয়েছে!`
        );
      }
    } finally {
      setUploading(false);
      if (multiPhotoInputRef.current) multiPhotoInputRef.current.value = "";
    }
  }

  function movePhoto(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setPhotos(next);
  }

  async function handleSubmit() {
    if (!title.trim()) {
      onNotice("error", "অনুগ্রহ করে শিরোনাম লিখুন।");
      return;
    }

    if (activeType === "photo" && photos.length === 0) {
      onNotice("error", "অ্যালবামে কমপক্ষে একটি ছবি আপলোড করুন।");
      return;
    }

    if (activeType !== "photo") {
      if (youtubeUrl.trim() && !detectedYouTubeId) {
        onNotice("error", "সঠিক YouTube ভিডিও বা Shorts লিঙ্ক দিন।");
        return;
      }
      if (!effectivePreviewThumb) {
        onNotice(
          "error",
          "একটি YouTube লিঙ্ক দিন অথবা থাম্বনেইল ছবি আপলোড করুন।"
        );
        return;
      }
    }

    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/media-posts/${editingId}`
        : "/api/media-posts";
      const method = editingId ? "PATCH" : "POST";

      const payload =
        activeType === "photo"
          ? {
              type: "photo",
              title: title.trim(),
              photos,
              thumbnail: photos[0].src,
              thumbnailFileId: photos[0].fileId || null,
              isPublished,
            }
          : {
              type: activeType,
              title: title.trim(),
              channelName: channelName.trim() || "খুলনা মেইল",
              youtubeUrl: youtubeUrl.trim() || null,
              caption: caption.trim() || null,
              thumbnail: effectivePreviewThumb,
              thumbnailFileId: thumbnail ? thumbnailFileId || null : null,
              isFeatured,
              isPublished,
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
        onNotice("error", data.error || "সংরক্ষণ করা যায়নি।");
        return;
      }

      onNotice(
        "success",
        editingId
          ? "সফলভাবে আপডেট হয়েছে!"
          : "সফলভাবে যুক্ত হয়েছে এবং হোমপেজে লাইভ দেখাবে!"
      );
      resetForm();
      await loadItems();
    } catch {
      onNotice("error", "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: AdminMediaPost) {
    setBusyId(item._id);
    try {
      const res = await fetch(`/api/media-posts/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice("error", "অবস্থা পরিবর্তন করা যায়নি।");
        return;
      }
      onNotice(
        "success",
        !item.isPublished ? "সফলভাবে প্রকাশিত হয়েছে।" : "খসড়া হিসেবে রাখা হয়েছে।"
      );
      await loadItems();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: AdminMediaPost) {
    const confirmed = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${item.title}" মুছে ফেলতে চান?`
    );
    if (!confirmed) return;

    setBusyId(item._id);
    try {
      const res = await fetch(`/api/media-posts/${item._id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        onNotice("error", "মুছে ফেলা যায়নি।");
        return;
      }
      if (editingId === item._id) resetForm();
      onNotice("success", "সফলভাবে মুছে ফেলা হয়েছে।");
      await loadItems();
    } finally {
      setBusyId(null);
    }
  }

  const meta = TYPE_META[activeType];
  const filteredItems = items.filter((item) => item.type === activeType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-[24px] font-bold text-[#1d2327]">{meta.title}</h1>
        <p className="text-[13.5px] text-[#50575e]">{meta.subtitle}</p>
      </div>

      {/* Type Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#c3c4c7] pb-3">
        {(
          [
            { id: "short", label: "শর্টস", count: counts.short },
            { id: "photo", label: "ফটো গ্যালারি", count: counts.photo },
            { id: "video", label: "ভিডিও", count: counts.video },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchType(tab.id)}
            className={`cursor-pointer px-4 py-2 text-[14px] font-bold transition ${
              activeType === tab.id
                ? "bg-brand-red text-white"
                : "border border-[#c3c4c7] bg-white text-[#1d2327] hover:border-brand-green"
            }`}
          >
            {tab.label} ({toBengaliNumber(tab.count)})
          </button>
        ))}
      </div>

      {/* Add / Edit Form */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex items-center justify-between border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {editingId ? "আইটেম এডিট করুন" : meta.addLabel}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-[13px] font-semibold text-brand-red hover:underline"
            >
              এডিট বাতিল করুন
            </button>
          )}
        </div>

        <div className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label
                htmlFor="media-title"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                শিরোনাম *
              </label>
              <input
                id="media-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  activeType === "photo"
                    ? "অ্যালবামের শিরোনাম লিখুন..."
                    : "শিরোনাম লিখুন..."
                }
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14.5px] outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="media-status"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                অবস্থা
              </label>
              <select
                id="media-status"
                value={isPublished ? "published" : "draft"}
                onChange={(e) => setIsPublished(e.target.value === "published")}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              >
                <option value="published">প্রকাশিত (সাইটে দেখাবে)</option>
                <option value="draft">খসড়া (লুকানো থাকবে)</option>
              </select>
            </div>
          </div>

          {/* PHOTO ALBUM FORM */}
          {activeType === "photo" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-[#1d2327]">
                  অ্যালবামের ছবিসমূহ ({toBengaliNumber(photos.length)}টি) — প্রথম ছবিটি কভার হিসেবে দেখাবে
                </p>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => multiPhotoInputRef.current?.click()}
                  className="cursor-pointer border border-[#2271b1] bg-white px-3.5 py-1.5 text-[13px] font-bold text-[#2271b1] transition hover:bg-[#2271b1] hover:text-white disabled:opacity-60"
                >
                  {uploading ? "আপলোড হচ্ছে..." : "+ এক বা একাধিক ছবি আপলোড"}
                </button>
                <input
                  ref={multiPhotoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleMultiPhotoUpload(e.target.files)}
                />
              </div>

              {photos.length === 0 ? (
                <div
                  onClick={() => multiPhotoInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-[#c3c4c7] bg-[#f6f7f7] p-8 text-center transition hover:border-brand-green"
                >
                  <p className="text-[14px] font-bold text-[#1d2327]">
                    এখানে ক্লিক করে অ্যালবামের ছবি নির্বাচন করুন
                  </p>
                  <p className="mt-1 text-[12.5px] text-[#50575e]">
                    একসাথে একাধিক ছবি সিলেক্ট করে ImageKit-এ আপলোড করতে পারবেন
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((photo, index) => (
                    <div
                      key={`${photo.src}-${index}`}
                      className="border border-[#c3c4c7] bg-[#fafafa] p-2.5"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
                        <Image
                          src={photo.src}
                          alt={photo.alt || title || "অ্যালবাম ছবি"}
                          fill
                          sizes="260px"
                          className="object-cover object-center"
                        />
                        {index === 0 && (
                          <span className="absolute left-1.5 top-1.5 bg-brand-green px-2 py-0.5 text-[11px] font-bold text-white">
                            কভার
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPhotos((prev) =>
                            prev.map((p, i) =>
                              i === index ? { ...p, caption: val } : p
                            )
                          );
                        }}
                        placeholder="ছবির ক্যাপশন..."
                        className="mt-2 w-full border border-[#c3c4c7] bg-white px-2 py-1 text-[12.5px] outline-none focus:border-brand-green"
                      />
                      <div className="mt-2 flex items-center justify-between text-[12px]">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => movePhoto(index, -1)}
                            className="cursor-pointer border border-[#c3c4c7] bg-white px-1.5 py-0.5 disabled:opacity-40"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            disabled={index === photos.length - 1}
                            onClick={() => movePhoto(index, 1)}
                            className="cursor-pointer border border-[#c3c4c7] bg-white px-1.5 py-0.5 disabled:opacity-40"
                          >
                            →
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) =>
                              prev.filter((_, i) => i !== index)
                            )
                          }
                          className="cursor-pointer font-semibold text-brand-red hover:underline"
                        >
                          সরান
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* SHORTS / VIDEO FORM */
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="yt-url"
                    className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
                  >
                    {activeType === "short"
                      ? "YouTube Shorts লিঙ্ক (বা ১১ অক্ষরের ID)"
                      : "YouTube ভিডিও লিঙ্ক (বা ১১ অক্ষরের ID)"}
                  </label>
                  <input
                    id="yt-url"
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder={
                      activeType === "short"
                        ? "https://youtube.com/shorts/..."
                        : "https://www.youtube.com/watch?v=..."
                    }
                    className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
                  />
                  {youtubeUrl.trim() && (
                    <p
                      className={`mt-1 text-[12px] font-semibold ${
                        detectedYouTubeId
                          ? "text-brand-green"
                          : "text-brand-red"
                      }`}
                    >
                      {detectedYouTubeId
                        ? `✓ YouTube ID শনাক্ত হয়েছে: ${detectedYouTubeId}`
                        : "সঠিক YouTube লিঙ্ক বা ID দিন"}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="media-channel"
                      className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
                    >
                      চ্যানেল / ডেস্ক নাম
                    </label>
                    <input
                      id="media-channel"
                      type="text"
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      placeholder="খুলনা মেইল"
                      className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
                    />
                  </div>

                  {activeType === "short" ? (
                    <div>
                      <label
                        htmlFor="short-caption"
                        className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
                      >
                        নিচের ক্যাপশন (ঐচ্ছিক)
                      </label>
                      <input
                        id="short-caption"
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="ছোট বিবরণ..."
                        className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
                      />
                    </div>
                  ) : (
                    <div className="flex items-end pb-2">
                      <label className="flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-[#1d2327]">
                        <input
                          type="checkbox"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                          className="h-4 w-4 accent-brand-green"
                        />
                        উপরের বড় ফিচার্ড স্লটে দেখাবে
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnail Preview / Custom Upload */}
              <div className="space-y-2">
                <label className="block text-[13.5px] font-semibold text-[#1d2327]">
                  থাম্বনেইল (YouTube অটো বা কাস্টম আপলোড)
                </label>

                {effectivePreviewThumb ? (
                  <div className="space-y-2">
                    <div
                      className={`relative w-full overflow-hidden border border-slate-200 bg-black ${
                        activeType === "short"
                          ? "mx-auto aspect-[9/16] max-w-[160px]"
                          : "aspect-video"
                      }`}
                    >
                      <Image
                        src={effectivePreviewThumb}
                        alt={title || "থাম্বনেইল"}
                        fill
                        sizes="280px"
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[12px]">
                      <button
                        type="button"
                        onClick={() => thumbInputRef.current?.click()}
                        className="cursor-pointer font-semibold text-brand-green hover:underline"
                      >
                        কাস্টম ছবি দিন
                      </button>
                      {thumbnail && (
                        <button
                          type="button"
                          onClick={() => {
                            setThumbnail("");
                            setThumbnailFileId("");
                          }}
                          className="cursor-pointer font-semibold text-brand-red hover:underline"
                        >
                          রিসেট
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => thumbInputRef.current?.click()}
                    className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#c3c4c7] bg-[#f6f7f7] p-4 text-center hover:border-brand-green"
                  >
                    <p className="text-[13px] font-bold text-[#1d2327]">
                      {uploading
                        ? "আপলোড হচ্ছে..."
                        : "কাস্টম থাম্বনেইল আপলোড করুন"}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#50575e]">
                      অথবা YouTube লিঙ্ক দিলে অটোমেটিক চলে আসবে
                    </p>
                  </div>
                )}

                <input
                  ref={thumbInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    void handleThumbnailUpload(e.target.files?.[0])
                  }
                />
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => void handleSubmit()}
              className="cursor-pointer bg-brand-green px-5 py-2.5 text-[14.5px] font-bold text-white transition hover:bg-brand-green-deep disabled:opacity-60"
            >
              {saving
                ? "সংরক্ষণ হচ্ছে..."
                : editingId
                  ? "আপডেট করুন"
                  : isPublished
                    ? "প্রকাশ করুন"
                    : "খসড়া সেভ করুন"}
            </button>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            সব {meta.title} ({toBengaliNumber(filteredItems.length)})
          </h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            লোড হচ্ছে...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            ডাটাবেজে এখনো কোনো {meta.title} যোগ করা হয়নি।
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredItems.map((item) => {
              const isBusy = busyId === item._id;
              return (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 p-4 hover:bg-[#f6f7f7] sm:flex-row sm:items-center"
                >
                  <div
                    className={`relative shrink-0 overflow-hidden bg-slate-200 ${
                      item.type === "short"
                        ? "h-[84px] w-[52px]"
                        : "h-[64px] w-[108px]"
                    }`}
                  >
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="120px"
                      className="object-cover object-center"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[11.5px] font-bold ${
                          item.isPublished
                            ? "bg-emerald-100 text-brand-green-deep"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.isPublished ? "প্রকাশিত" : "খসড়া"}
                      </span>
                      {item.type === "photo" && (
                        <span className="bg-[#1d2327] px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          {toBengaliNumber(item.photos?.length ?? 0)}টি ছবি
                        </span>
                      )}
                      {item.youtubeId && (
                        <span className="bg-brand-red px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          YouTube: {item.youtubeId}
                        </span>
                      )}
                      {item.type === "video" && item.isFeatured && (
                        <span className="bg-brand-green px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          ফিচার্ড
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[15px] font-bold text-[#1d2327]">
                      {item.title}
                    </p>
                    <p className="text-[12.5px] text-[#50575e]">
                      {item.channelName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="cursor-pointer border border-brand-green bg-white px-2.5 py-1 text-[12.5px] font-semibold text-brand-green hover:bg-brand-green hover:text-white"
                    >
                      এডিট
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleTogglePublish(item)}
                      className="cursor-pointer border border-amber-600 bg-white px-2.5 py-1 text-[12.5px] font-semibold text-amber-700 hover:bg-amber-600 hover:text-white disabled:opacity-50"
                    >
                      {item.isPublished ? "খসড়া করুন" : "প্রকাশ করুন"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(item)}
                      className="cursor-pointer border border-brand-red bg-white px-2.5 py-1 text-[12.5px] font-semibold text-brand-red hover:bg-brand-red hover:text-white disabled:opacity-50"
                    >
                      {isBusy ? "মুছছে..." : "মুছুন"}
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
