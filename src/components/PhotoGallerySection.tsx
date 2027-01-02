"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { GalleryAlbum } from "@/data/photoGallery";

function GalleryStackIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="14" height="12" rx="1.5" />
      <path d="M7 17v2a1.5 1.5 0 0 0 1.5 1.5H20A1.5 1.5 0 0 0 21.5 19V9A1.5 1.5 0 0 0 20 7.5h-3" />
      <circle cx="8" cy="10" r="1.3" fill="currentColor" stroke="none" />
      <path d="m5 15 3.5-3.2 2.5 2.3 2-1.8 2 2.7" />
    </svg>
  );
}

export default function PhotoGallerySection({
  liveAlbums = [],
}: {
  liveAlbums?: GalleryAlbum[];
} = {}) {
  const [activeAlbumIndex, setActiveAlbumIndex] = useState<number>(0);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const allAlbums = liveAlbums;
  const safeAlbumIndex =
    allAlbums.length > 0 && activeAlbumIndex < allAlbums.length
      ? activeAlbumIndex
      : 0;
  const activeAlbum = allAlbums[safeAlbumIndex];
  const safePhotoIndex =
    activeAlbum && activePhotoIndex < activeAlbum.photos.length
      ? activePhotoIndex
      : 0;
  const activePhoto = activeAlbum?.photos[safePhotoIndex] ?? activeAlbum?.photos[0];

  useEffect(() => {
    if (!shareCopied) return;
    const timer = window.setTimeout(() => setShareCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [shareCopied]);

  const handleSelectAlbum = useCallback((index: number) => {
    setActiveAlbumIndex(index);
    setActivePhotoIndex(0);
  }, []);

  const handlePrevPhoto = useCallback(() => {
    if (!activeAlbum || allAlbums.length === 0) return;
    if (safePhotoIndex > 0) {
      setActivePhotoIndex(safePhotoIndex - 1);
      return;
    }
    const prevAlbumIdx =
      safeAlbumIndex === 0 ? allAlbums.length - 1 : safeAlbumIndex - 1;
    const prevAlbum = allAlbums[prevAlbumIdx];
    setActiveAlbumIndex(prevAlbumIdx);
    setActivePhotoIndex(Math.max(0, prevAlbum.photos.length - 1));
  }, [activeAlbum, allAlbums, safeAlbumIndex, safePhotoIndex]);

  const handleNextPhoto = useCallback(() => {
    if (!activeAlbum || allAlbums.length === 0) return;
    if (safePhotoIndex < activeAlbum.photos.length - 1) {
      setActivePhotoIndex(safePhotoIndex + 1);
      return;
    }
    const nextAlbumIdx =
      safeAlbumIndex === allAlbums.length - 1 ? 0 : safeAlbumIndex + 1;
    setActiveAlbumIndex(nextAlbumIdx);
    setActivePhotoIndex(0);
  }, [activeAlbum, allAlbums, safeAlbumIndex, safePhotoIndex]);

  const totalSlideCount = allAlbums.reduce(
    (sum, album) => sum + album.photos.length,
    0
  );

  // Auto-slide across photos and albums (pauses on hover/focus)
  useEffect(() => {
    if (isPaused || totalSlideCount <= 1) return;

    const timer = window.setInterval(() => {
      handleNextPhoto();
    }, 3500);

    return () => window.clearInterval(timer);
  }, [isPaused, totalSlideCount, handleNextPhoto]);

  async function handleShare() {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}#photo-gallery`
        : "";

    try {
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShareCopied(true);
    } catch {
      setShareCopied(true);
    }
  }

  if (!activeAlbum || !activePhoto) return null;

  return (
    <section
      id="photo-gallery"
      aria-label="ফটো"
      className="w-full bg-[linear-gradient(135deg,#025405_0%,#026B06_55%,#014204_100%)] py-8 text-white lg:py-10"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex items-center gap-4">
          <div className="flex shrink-0 items-center gap-2.5">
            <GalleryStackIcon className="h-6 w-6 text-white" />
            <h2 className="text-[22px] font-bold leading-none text-white xl:text-[24px]">
              ফটো
            </h2>
          </div>
          <span className="h-[2px] flex-1 bg-white/85" aria-hidden="true" />
        </div>

        {/* 2-Column Interactive Gallery */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Main Photo Viewer */}
          <div
            className="lg:col-span-9 lg:border-r lg:border-white/20 lg:pr-5"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          >
            {/* White-bordered Main Photo Stage */}
            <div className="group relative aspect-[16/10] w-full overflow-hidden border-2 border-white/90 bg-black lg:h-[460px] xl:h-[510px]">
              <Image
                key={activePhoto.id}
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 72vw"
                className="object-cover object-center transition-transform duration-500 ease-out"
              />

              {/* Top-Right Vertical Social Icon Stack */}
              <div className="absolute right-3.5 top-3.5 z-10 flex flex-col gap-2">
                <a
                  href="#facebook"
                  aria-label="Facebook-এ শেয়ার করুন"
                  className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#2B3038]/85 text-white transition hover:bg-brand-red"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4Z" />
                  </svg>
                </a>
                <a
                  href="#instagram"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#2B3038]/85 text-white transition hover:bg-brand-red"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href="#x"
                  aria-label="X-এ শেয়ার করুন"
                  className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#2B3038]/85 text-white transition hover:bg-brand-red"
                >
                  <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" fill="currentColor" aria-hidden="true">
                    <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.5L6.4 22H3.3l7.3-8.4L.8 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
                  </svg>
                </a>
              </div>

              {/* Left Carousel Arrow */}
              <button
                type="button"
                onClick={handlePrevPhoto}
                aria-label="আগের ছবি"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white transition hover:bg-black/65"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              {/* Right Carousel Arrow */}
              <button
                type="button"
                onClick={handleNextPhoto}
                aria-label="পরের ছবি"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/35 text-white transition hover:bg-black/65"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>

              {/* Bottom Caption Bar */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-black/90 via-black/65 to-transparent px-12 pb-3 pt-10 text-center">
                <p className="text-[14.5px] font-medium text-white drop-shadow sm:text-[16px]">
                  {activePhoto.caption}
                </p>
                <span className="absolute bottom-2.5 right-3 text-white/95">
                  <GalleryStackIcon className="h-6 w-6" />
                </span>
              </div>
            </div>

            {/* Share Action */}
            <div className="mt-3 flex items-center justify-center">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm px-3 py-1 text-[15px] font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
                <span>{shareCopied ? "লিংক কপি হয়েছে" : "Share"}</span>
              </button>
            </div>

            {/* Centered 5-Photo Thumbnail Strip */}
            <div className="no-scrollbar mt-2 flex items-center justify-start gap-2.5 overflow-x-auto pb-1 sm:justify-center">
              {activeAlbum.photos.map((photo, index) => {
                const isSelected = index === safePhotoIndex;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoIndex(index)}
                    aria-label={`ছবি ${index + 1} দেখুন`}
                    aria-pressed={isSelected}
                    className={`relative aspect-[16/10] w-[86px] shrink-0 cursor-pointer overflow-hidden border-2 transition sm:w-[104px] ${
                      isSelected
                        ? "border-white opacity-100"
                        : "border-transparent opacity-55 hover:opacity-90"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="104px"
                      className="object-cover object-center"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Scrollable Album List */}
          <aside aria-label="ফটো অ্যালবাম তালিকা" className="lg:col-span-3">
            <div className="gallery-scrollbar max-h-[420px] space-y-3.5 overflow-y-auto pr-2 lg:h-[580px] lg:max-h-none xl:h-[630px]">
              {allAlbums.map((album, index) => {
                const isActive = index === safeAlbumIndex;
                return (
                  <button
                    key={album.id}
                    type="button"
                    onClick={() => handleSelectAlbum(index)}
                    className={`group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border text-left transition ${
                      isActive
                        ? "border-white ring-1 ring-white/80"
                        : "border-white/25 hover:border-white/65"
                    }`}
                  >
                    <Image
                      src={album.cover}
                      alt={album.coverAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 24vw"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />

                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
                      aria-hidden="true"
                    />

                    <p
                      className={`absolute inset-x-0 bottom-0 px-3 pb-2.5 pr-9 text-center text-[13.5px] font-bold leading-[1.35] drop-shadow xl:text-[14.5px] ${
                        isActive ? "text-[#FFE066]" : "text-white"
                      }`}
                    >
                      {album.title}
                    </p>

                    <span className="absolute bottom-2 right-2 text-white/90">
                      <GalleryStackIcon className="h-5 w-5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
