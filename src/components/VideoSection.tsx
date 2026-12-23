"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FEATURED_VIDEOS,
  MORE_VIDEOS,
  VideoNewsItem,
} from "@/data/videoNews";

function YouTubePlayButton({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`flex items-center justify-center rounded-xl bg-[#E60000] text-white shadow-lg transition-transform duration-200 group-hover:scale-110 ${
        large ? "h-12 w-[68px]" : "h-9 w-[52px]"
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className={large ? "ml-0.5 h-7 w-7" : "ml-0.5 h-5 w-5"}
        fill="currentColor"
      >
        <path d="M8 5v14l11-7Z" />
      </svg>
    </span>
  );
}

function VideoCard({
  item,
  large = false,
  onPlay,
}: {
  item: VideoNewsItem;
  large?: boolean;
  onPlay: (video: VideoNewsItem) => void;
}) {
  return (
    <article className="h-full">
      <button
        type="button"
        onClick={() => onPlay(item)}
        className="group flex h-full w-full cursor-pointer flex-col overflow-hidden bg-[#22252A] text-left shadow-md transition hover:shadow-xl dark:bg-[#1a1d24]"
      >
        {/* 16:9 Video Thumbnail Stage */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <Image
            src={item.thumbnail}
            alt={item.thumbnailAlt}
            fill
            sizes={
              large
                ? "(max-width: 1024px) 100vw, 48vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 24vw"
            }
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Top Embed Header Bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-3 pb-5 pt-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-green text-[10px] font-bold text-white ring-1 ring-white/50">
              খ
            </span>
            <span className="truncate text-[13px] font-medium text-white drop-shadow">
              {item.title}
            </span>
          </div>

          {/* Centered Red Play Button */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25">
            <YouTubePlayButton large={large} />
          </div>

          {/* Bottom Controls Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/35 to-transparent px-3 pb-2 pt-5">
            <div className="flex items-center gap-2 text-white/90">
              {large && (
                <>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m15 10 5-5-5-5" />
                      <path d="M4 20v-7a4 4 0 0 1 4-4h12" />
                    </svg>
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </span>
                </>
              )}
            </div>

            <span className="inline-flex items-center gap-1 rounded-xs bg-black/70 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-[2px]">
              <span>Watch on</span>
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#FF0000]" fill="currentColor" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
              </svg>
              <span className="font-bold">YouTube</span>
            </span>
          </div>
        </div>

        {/* Dark Title Tray */}
        <div className={large ? "flex-1 px-4 py-3.5 sm:px-5 sm:py-4" : "flex-1 px-3.5 py-3"}>
          <h3
            className={`font-semibold text-white transition-colors group-hover:text-emerald-300 ${
              large
                ? "line-clamp-2 text-[18px] leading-[1.4] xl:text-[20px]"
                : "line-clamp-3 text-[15px] leading-[1.42] xl:text-[16px]"
            }`}
          >
            {item.title}
          </h3>
        </div>
      </button>
    </article>
  );
}

export default function VideoSection({
  liveVideos = [],
}: {
  liveVideos?: Array<VideoNewsItem & { isFeatured?: boolean }>;
} = {}) {
  const [activeVideo, setActiveVideo] = useState<VideoNewsItem | null>(null);

  const liveFeatured = liveVideos.filter((v) => v.isFeatured !== false);
  const liveMore = liveVideos.filter((v) => v.isFeatured === false);
  const featuredVideos = [...liveFeatured, ...FEATURED_VIDEOS].slice(0, 2);
  const overflowFeatured = [...liveFeatured, ...FEATURED_VIDEOS].slice(2);
  const moreVideos = [...liveMore, ...overflowFeatured, ...MORE_VIDEOS].slice(0, 4);

  useEffect(() => {
    if (!activeVideo) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveVideo(null);
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeVideo]);

  return (
    <section
      id="video"
      aria-label="ভিডিও"
      className="w-full bg-[linear-gradient(135deg,#990000_0%,#B80000_50%,#7A0000_100%)] py-8 text-white lg:py-10"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="border-b border-white/35 pb-2.5">
          <Link
            href="#video-all"
            className="inline-flex items-center gap-1.5 text-[22px] font-bold leading-none text-white transition hover:text-white/85 xl:text-[24px]"
          >
            <span>ভিডিও</span>
            <svg
              viewBox="0 0 20 20"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m7.5 4.5 5.5 5.5-5.5 5.5" />
            </svg>
          </Link>
        </div>

        {/* Top Row: 2 Large Video Cards */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-white/30">
          {featuredVideos.map((video, index) => (
            <div
              key={video.id}
              className={index === 0 ? "lg:pr-6" : "lg:pl-6"}
            >
              <VideoCard item={video} large onPlay={setActiveVideo} />
            </div>
          ))}
        </div>

        {/* Horizontal Divider */}
        <div className="my-6 border-t border-white/30" aria-hidden="true" />

        {/* Bottom Row: 4 Medium Video Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {moreVideos.map((video) => (
            <VideoCard key={video.id} item={video} onPlay={setActiveVideo} />
          ))}
        </div>
      </div>

      {/* Interactive Video Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-lg bg-[#1c1f24] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 sm:px-5">
              <h3 className="line-clamp-1 pr-4 text-[16px] font-bold text-white sm:text-[18px]">
                {activeVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="ভিডিও বন্ধ করুন"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {activeVideo.youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="relative flex h-full w-full items-center justify-center">
                  <Image
                    src={activeVideo.thumbnail}
                    alt={activeVideo.thumbnailAlt}
                    fill
                    sizes="900px"
                    className="object-cover opacity-55"
                  />
                  <div className="relative z-10 mx-4 rounded-lg bg-black/75 px-6 py-5 text-center backdrop-blur-sm">
                    <div className="mx-auto mb-3 flex h-12 w-[68px] items-center justify-center rounded-xl bg-[#E60000] text-white">
                      <svg viewBox="0 0 24 24" className="ml-0.5 h-7 w-7" fill="currentColor" aria-hidden="true">
                        <path d="M8 5v14l11-7Z" />
                      </svg>
                    </div>
                    <p className="text-[16px] font-bold text-white">
                      YouTube ভিডিও লিংক যুক্ত করার জন্য প্রস্তুত
                    </p>
                    <p className="mt-1 text-[13.5px] text-white/75">
                      <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
                        src/data/videoNews.ts
                      </code>{" "}
                      ফাইলে আসল <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">youtubeId</code> বসালেই এখানে ভিডিও চালু হবে।
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
