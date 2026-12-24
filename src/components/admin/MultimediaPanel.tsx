"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAdminLang } from "@/components/admin/AdminLangContext";
import { uploadImageSmart } from "@/lib/clientUpload";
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
  {
    title: string;
    titleEn: string;
    subtitle: string;
    subtitleEn: string;
    addLabel: string;
    addLabelEn: string;
    folder: string;
  }
> = {
  short: {
    title: "শর্টস (Shorts)",
    titleEn: "Shorts",
    subtitle:
      "YouTube Shorts লিঙ্ক অথবা কাস্টম ৯:১৬ থাম্বনেইলসহ শর্টস ভিডিও যোগ, এডিট ও ডিলিট করুন",
    subtitleEn:
      "Add, edit, and delete vertical Shorts using a YouTube Shorts link or custom 9:16 thumbnail.",
    addLabel: "+ নতুন শর্টস যোগ করুন",
    addLabelEn: "+ Add New Short",
    folder: "/khulnamail/shorts",
  },
  photo: {
    title: "ফটো গ্যালারি (অ্যালবাম)",
    titleEn: "Photo Gallery (Albums)",
    subtitle:
      "একাধিক ছবিসহ ফটো অ্যালবাম তৈরি করুন, প্রতিটি ছবির ক্যাপশন লিখুন ও ক্রম সাজান",
    subtitleEn:
      "Create multi-photo albums, add captions, and arrange photo order.",
    addLabel: "+ নতুন ফটো অ্যালবাম যোগ করুন",
    addLabelEn: "+ Add New Photo Album",
    folder: "/khulnamail/photos",
  },
  video: {
    title: "ভিডিও (Videos)",
    titleEn: "Videos",
    subtitle:
      "YouTube ভিডিও লিঙ্ক যুক্ত করুন (থাম্বনেইল অটোমেটিক লোড হবে অথবা কাস্টম থাম্বনেইল দিন)",
    subtitleEn:
      "Add YouTube video links (thumbnail loads automatically or upload a custom image).",
    addLabel: "+ নতুন ভিডিও যোগ করুন",
    addLabelEn: "+ Add New Video",
    folder: "/khulnamail/videos",
  },
};

export default function MultimediaPanel({
  activeType,
  onChangeType,
  onNotice,
  onUnauthorized,
}: MultimediaPanelProps) {
  const { lang, t, fmtNum } = useAdminLang();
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
        onNotice(
          "error",
          data.error || t("Failed to load list.", "তালিকা লোড করা যায়নি।")
        );
        return;
      }
      setItems(data.items ?? []);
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
    const result = await uploadImageSmart(file, folder);
    if (!result.ok) {
      if (result.unauthorized) {
        onUnauthorized();
        return null;
      }
      onNotice("error", result.error);
      return null;
    }
    return { url: result.data.url, fileId: result.data.fileId };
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
        onNotice(
          "success",
          t(
            "Thumbnail uploaded to ImageKit!",
            "থাম্বনেইল ছবিটি ImageKit-এ আপলোড হয়েছে!"
          )
        );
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
          t(
            `${added.length} photo(s) added to album!`,
            `${fmtNum(added.length)}টি ছবি অ্যালবামে যুক্ত হয়েছে!`
          )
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
      onNotice(
        "error",
        t("Please enter a title.", "অনুগ্রহ করে শিরোনাম লিখুন।")
      );
      return;
    }

    if (activeType === "photo" && photos.length === 0) {
      onNotice(
        "error",
        t(
          "Please upload at least one photo for the album.",
          "অ্যালবামে কমপক্ষে একটি ছবি আপলোড করুন।"
        )
      );
      return;
    }

    if (activeType !== "photo") {
      if (youtubeUrl.trim() && !detectedYouTubeId) {
        onNotice(
          "error",
          t(
            "Please enter a valid YouTube video or Shorts URL.",
            "সঠিক YouTube ভিডিও বা Shorts লিঙ্ক দিন।"
          )
        );
        return;
      }
      if (!effectivePreviewThumb) {
        onNotice(
          "error",
          t(
            "Provide a YouTube URL or upload a thumbnail image.",
            "একটি YouTube লিঙ্ক দিন অথবা থাম্বনেইল ছবি আপলোড করুন।"
          )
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
        onNotice(
          "error",
          data.error || t("Failed to save.", "সংরক্ষণ করা যায়নি।")
        );
        return;
      }

      onNotice(
        "success",
        editingId
          ? t("Updated successfully!", "সফলভাবে আপডেট হয়েছে!")
          : t(
              "Added successfully and now live on homepage!",
              "সফলভাবে যুক্ত হয়েছে এবং হোমপেজে লাইভ দেখাবে!"
            )
      );
      resetForm();
      await loadItems();
    } catch {
      onNotice(
        "error",
        t(
          "Could not connect to server.",
          "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।"
        )
      );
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
        onNotice(
          "error",
          t("Failed to change status.", "অবস্থা পরিবর্তন করা যায়নি।")
        );
        return;
      }
      onNotice(
        "success",
        !item.isPublished
          ? t("Published successfully.", "সফলভাবে প্রকাশিত হয়েছে।")
          : t("Moved to draft.", "খসড়া হিসেবে রাখা হয়েছে।")
      );
      await loadItems();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: AdminMediaPost) {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to delete "${item.title}"?`,
        `আপনি কি নিশ্চিতভাবে "${item.title}" মুছে ফেলতে চান?`
      )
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
        onNotice("error", t("Failed to delete.", "মুছে ফেলা যায়নি।"));
        return;
      }
      if (editingId === item._id) resetForm();
      onNotice("success", t("Deleted successfully.", "সফলভাবে মুছে ফেলা হয়েছে।"));
      await loadItems();
    } finally {
      setBusyId(null);
    }
  }

  const meta = TYPE_META[activeType];
  const displayTitle = lang === "en" ? meta.titleEn : meta.title;
  const displaySubtitle = lang === "en" ? meta.subtitleEn : meta.subtitle;
  const displayAddLabel = lang === "en" ? meta.addLabelEn : meta.addLabel;
  const filteredItems = items.filter((item) => item.type === activeType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-[24px] font-bold text-[#1d2327]">
          {displayTitle}
        </h1>
        <p className="text-[13.5px] text-[#50575e]">{displaySubtitle}</p>
      </div>

      {/* Type Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#c3c4c7] pb-3">
        {(
          [
            { id: "short", label: t("Shorts", "শর্টস"), count: counts.short },
            {
              id: "photo",
              label: t("Photo Gallery", "ফটো গ্যালারি"),
              count: counts.photo,
            },
            { id: "video", label: t("Videos", "ভিডিও"), count: counts.video },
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
            {tab.label} ({fmtNum(tab.count)})
          </button>
        ))}
      </div>

      {/* Add / Edit Form */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="flex items-center justify-between border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {editingId ? t("Edit Item", "আইটেম এডিট করুন") : displayAddLabel}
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

        <div className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label
                htmlFor="media-title"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Title *", "শিরোনাম *")}
              </label>
              <input
                id="media-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  activeType === "photo"
                    ? t("Enter album title...", "অ্যালবামের শিরোনাম লিখুন...")
                    : t("Enter title...", "শিরোনাম লিখুন...")
                }
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14.5px] outline-none focus:border-brand-green"
              />
            </div>

            <div>
              <label
                htmlFor="media-status"
                className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
              >
                {t("Status", "অবস্থা")}
              </label>
              <select
                id="media-status"
                value={isPublished ? "published" : "draft"}
                onChange={(e) => setIsPublished(e.target.value === "published")}
                className="w-full border border-[#8c8f94] bg-white px-3 py-2 text-[14px] outline-none focus:border-brand-green"
              >
                <option value="published">
                  {t("Published (Visible on site)", "প্রকাশিত (সাইটে দেখাবে)")}
                </option>
                <option value="draft">
                  {t("Draft (Hidden)", "খসড়া (লুকানো থাকবে)")}
                </option>
              </select>
            </div>
          </div>

          {/* PHOTO ALBUM FORM */}
          {activeType === "photo" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-[#1d2327]">
                  {t(
                    `Album Photos (${photos.length}) — First photo is used as cover`,
                    `অ্যালবামের ছবিসমূহ (${fmtNum(photos.length)}টি) — প্রথম ছবিটি কভার হিসেবে দেখাবে`
                  )}
                </p>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => multiPhotoInputRef.current?.click()}
                  className="cursor-pointer border border-[#2271b1] bg-white px-3.5 py-1.5 text-[13px] font-bold text-[#2271b1] transition hover:bg-[#2271b1] hover:text-white disabled:opacity-60"
                >
                  {uploading
                    ? t("Uploading...", "আপলোড হচ্ছে...")
                    : t("+ Upload Photos", "+ এক বা একাধিক ছবি আপলোড")}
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
                    {t(
                      "Click here to select album photos",
                      "এখানে ক্লিক করে অ্যালবামের ছবি নির্বাচন করুন"
                    )}
                  </p>
                  <p className="mt-1 text-[12.5px] text-[#50575e]">
                    {t(
                      "Select one or multiple images to upload directly to ImageKit",
                      "একসাথে একাধিক ছবি সিলেক্ট করে ImageKit-এ আপলোড করতে পারবেন"
                    )}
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
                          alt={photo.alt || title || t("Album photo", "অ্যালবাম ছবি")}
                          fill
                          sizes="260px"
                          className="object-cover object-center"
                        />
                        {index === 0 && (
                          <span className="absolute left-1.5 top-1.5 bg-brand-green px-2 py-0.5 text-[11px] font-bold text-white">
                            {t("Cover", "কভার")}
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
                        placeholder={t("Photo caption...", "ছবির ক্যাপশন...")}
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
                          {t("Remove", "সরান")}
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
                      ? t(
                          "YouTube Shorts URL (or 11-char ID)",
                          "YouTube Shorts লিঙ্ক (বা ১১ অক্ষরের ID)"
                        )
                      : t(
                          "YouTube Video URL (or 11-char ID)",
                          "YouTube ভিডিও লিঙ্ক (বা ১১ অক্ষরের ID)"
                        )}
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
                        ? t(
                            `✓ YouTube ID detected: ${detectedYouTubeId}`,
                            `✓ YouTube ID শনাক্ত হয়েছে: ${detectedYouTubeId}`
                          )
                        : t(
                            "Please enter a valid YouTube URL or ID",
                            "সঠিক YouTube লিঙ্ক বা ID দিন"
                          )}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="media-channel"
                      className="mb-1 block text-[13.5px] font-semibold text-[#1d2327]"
                    >
                      {t("Channel / Desk Name", "চ্যানেল / ডেস্ক নাম")}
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
                        {t("Bottom Caption (Optional)", "নিচের ক্যাপশন (ঐচ্ছিক)")}
                      </label>
                      <input
                        id="short-caption"
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder={t("Short caption...", "ছোট বিবরণ...")}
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
                        {t(
                          "Show in top featured video slot",
                          "উপরের বড় ফিচার্ড স্লটে দেখাবে"
                        )}
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Thumbnail Preview / Custom Upload */}
              <div className="space-y-2">
                <label className="block text-[13.5px] font-semibold text-[#1d2327]">
                  {t(
                    "Thumbnail (Auto YouTube or Custom)",
                    "থাম্বনেইল (YouTube অটো বা কাস্টম আপলোড)"
                  )}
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
                        alt={title || t("Thumbnail", "থাম্বনেইল")}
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
                        {t("Upload Custom Image", "কাস্টম ছবি দিন")}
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
                          {t("Reset", "রিসেট")}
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
                        ? t("Uploading...", "আপলোড হচ্ছে...")
                        : t(
                            "Upload Custom Thumbnail",
                            "কাস্টম থাম্বনেইল আপলোড করুন"
                          )}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#50575e]">
                      {t(
                        "Or paste a YouTube link to auto-load",
                        "অথবা YouTube লিঙ্ক দিলে অটোমেটিক চলে আসবে"
                      )}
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
                ? t("Saving...", "সংরক্ষণ হচ্ছে...")
                : editingId
                  ? t("Update", "আপডেট করুন")
                  : isPublished
                    ? t("Publish", "প্রকাশ করুন")
                    : t("Save Draft", "খসড়া সেভ করুন")}
            </button>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="border border-[#c3c4c7] bg-white">
        <div className="border-b border-[#c3c4c7] bg-[#f6f7f7] px-4 py-2.5">
          <h2 className="text-[15px] font-bold text-[#1d2327]">
            {t(
              `All ${displayTitle} (${filteredItems.length})`,
              `সব ${displayTitle} (${fmtNum(filteredItems.length)})`
            )}
          </h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t("Loading...", "লোড হচ্ছে...")}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8 text-center text-[14px] text-[#50575e]">
            {t(
              `No ${displayTitle} added yet.`,
              `ডাটাবেজে এখনো কোনো ${displayTitle} যোগ করা হয়নি।`
            )}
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
                        {item.isPublished
                          ? t("Published", "প্রকাশিত")
                          : t("Draft", "খসড়া")}
                      </span>
                      {item.type === "photo" && (
                        <span className="bg-[#1d2327] px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          {t(
                            `${item.photos?.length ?? 0} photos`,
                            `${fmtNum(item.photos?.length ?? 0)}টি ছবি`
                          )}
                        </span>
                      )}
                      {item.youtubeId && (
                        <span className="bg-brand-red px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          YouTube: {item.youtubeId}
                        </span>
                      )}
                      {item.type === "video" && item.isFeatured && (
                        <span className="bg-brand-green px-2 py-0.5 text-[11.5px] font-semibold text-white">
                          {t("Featured", "ফিচার্ড")}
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
                      {t("Edit", "এডিট")}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleTogglePublish(item)}
                      className="cursor-pointer border border-amber-600 bg-white px-2.5 py-1 text-[12.5px] font-semibold text-amber-700 hover:bg-amber-600 hover:text-white disabled:opacity-50"
                    >
                      {item.isPublished
                        ? t("Move to Draft", "খসড়া করুন")
                        : t("Publish", "প্রকাশ করুন")}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(item)}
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
