"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SHORTS_ITEMS, ShortVideoItem } from "@/data/shortsNews";

function ShortsPlayIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 98.94 122.88" className={className} aria-hidden="true">
      <path
        fill="#E60000"
        d="M63.49 2.71c11.59-6.04 25.94-1.64 32.04 9.83 6.1 11.47 1.65 25.66-9.94 31.7l-9.53 5.01c8.21.3 16.04 4.81 20.14 12.52 6.1 11.47 1.66 25.66-9.94 31.7l-50.82 26.7c-11.59 6.04-25.94 1.64-32.04-9.83-6.1-11.47-1.65-25.66 9.94-31.7l9.53-5.01c-8.21-.3-16.04-4.81-20.14-12.52-6.1-11.47-1.65-25.66 9.94-31.7l50.82-26.7z"
      />
      <polygon fill="#FFFFFF" points="36.06,80.93 36.06,41.95 69.51,61.44" />
    </svg>
  );
}

export default function ShortsSection() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeShort, setActiveShort] = useState<ShortVideoItem | null>(null);

  useEffect(() => {
    if (!activeShort) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveShort(null);
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeShort]);

  function scrollByDirection(direction: "left" | "right") {
    const container = scrollRef.current;
    if (!container) return;
    const distance = Math.max(container.clientWidth * 0.65, 280);
    container.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  }

  return (
    <section
      id="shorts"
      aria-label="শর্টস"
      className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Centered Header with Side Rules */}
      <div className="mb-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
        <h2 className="shrink-0 text-[22px] font-bold leading-none text-brand-green dark:text-emerald-400 xl:text-[24px]">
          শর্টস
        </h2>
        <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
      </div>

      {/* Horizontal 9:16 Reels Strip with Left / Right Arrows */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="আগের শর্টস"
          className="absolute left-2 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-brand-green shadow-md transition hover:scale-105 hover:bg-white dark:bg-[#1e2430]/95 dark:text-emerald-400 sm:flex"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m11 17-5-5 5-5M18 17l-5-5 5-5" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label="পরের শর্টস"
          className="absolute right-2 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-brand-green shadow-md transition hover:scale-105 hover:bg-white dark:bg-[#1e2430]/95 dark:text-emerald-400 sm:flex"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
          </svg>
        </button>

        <div
          ref={scrollRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        >
          {SHORTS_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveShort(item)}
              className="group relative aspect-[9/16] w-[210px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-xl bg-slate-900 text-left shadow-md transition hover:shadow-xl sm:w-[235px] lg:w-[calc((100%-64px)/5)]"
            >
              <Image
                src={item.thumbnail}
                alt={item.thumbnailAlt}
                fill
                sizes="(max-width: 640px) 210px, (max-width: 1024px) 235px, 20vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              />

              {/* Top Dark Gradient + Channel Header */}
              <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 via-black/45 to-transparent p-3 pb-10">
                <div className="flex items-start gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-green text-[11px] font-bold text-white ring-1 ring-white/50">
                    খ
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13.5px] font-bold leading-[1.3] text-white drop-shadow">
                      {item.title}
                    </p>
                    <span className="mt-0.5 block text-[11px] text-white/80">
                      {item.channelName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Centered Red YouTube Shorts Play Icon */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/25">
                <ShortsPlayIcon className="h-12 w-12 drop-shadow-lg transition-transform duration-200 group-hover:scale-110" />
              </div>

              {/* Bottom Caption Accent */}
              {item.caption && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-3.5 pt-10 text-center">
                  <span className="inline-block rounded-xs bg-black/55 px-2.5 py-1 text-[12.5px] font-semibold leading-[1.35] text-white">
                    {item.caption}
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 9:16 Vertical Shorts Modal */}
      {activeShort && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={activeShort.title}
          onClick={() => setActiveShort(null)}
        >
          <div
            className="relative aspect-[9/16] w-full max-w-[380px] overflow-hidden rounded-xl bg-black shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveShort(null)}
              aria-label="শর্টস বন্ধ করুন"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            {activeShort.youtubeId ? (
              <iframe
                src={`https://www.youtube.com/embed/${activeShort.youtubeId}?autoplay=1`}
                title={activeShort.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <div className="relative flex h-full w-full items-center justify-center">
                <Image
                  src={activeShort.thumbnail}
                  alt={activeShort.thumbnailAlt}
                  fill
                  sizes="380px"
                  className="object-cover opacity-60"
                />
                <div className="relative z-10 mx-5 rounded-lg bg-black/75 px-5 py-5 text-center backdrop-blur-sm">
                  <ShortsPlayIcon className="mx-auto mb-3 h-12 w-12" />
                  <p className="text-[15.5px] font-bold text-white">
                    {activeShort.title}
                  </p>
                  <p className="mt-2 text-[13px] text-white/75">
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
                      src/data/shortsNews.ts
                    </code>{" "}
                    ফাইলে <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">youtubeId</code> বসালেই শর্টস ভিডিও চালু হবে।
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
