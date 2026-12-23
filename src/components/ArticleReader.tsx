"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import AdBannerSlot from "@/components/AdBannerSlot";
import type { ArticleDetail } from "@/data/allArticles";
import type { LiveAdItem } from "@/lib/liveAds";
import { sanitizeArticleHtml } from "@/lib/sanitizeHtml";

const FONT_SIZES = [16.5, 18.5, 21] as const;

export default function ArticleReader({
  article,
  inlineAds = [],
}: {
  article: ArticleDetail;
  inlineAds?: LiveAdItem[];
}) {
  const [fontSizeIndex, setFontSizeIndex] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const bodyFontSize = FONT_SIZES[fontSizeIndex];
  const safeContentHtml = useMemo(
    () => (article.contentHtml ? sanitizeArticleHtml(article.contentHtml) : ""),
    [article.contentHtml]
  );

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function handleDecreaseFont() {
    setFontSizeIndex((prev) => Math.max(0, prev - 1));
  }

  function handleIncreaseFont() {
    setFontSizeIndex((prev) => Math.min(FONT_SIZES.length - 1, prev + 1));
  }

  async function handleCopyLink() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
      }
      setCopied(true);
    } catch {
      setCopied(true);
    }
  }

  function handleShare(platform: "facebook" | "x" | "whatsapp") {
    if (typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(article.title);
    const targets = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
    };
    window.open(targets[platform], "_blank", "noopener,noreferrer");
  }

  return (
    <div>
      {/* Reporter Byline & Reading Controls Toolbar */}
      <div className="mt-4 flex flex-col gap-3 border-y border-slate-200 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between print:border-slate-300">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-green text-sm font-bold text-white"
            aria-hidden="true"
          >
            খ
          </span>
          <div>
            <p className="text-[15px] font-bold text-[#141715] dark:text-slate-100">
              {article.reporter}
            </p>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              প্রকাশিত: {article.publishedAt}
            </p>
          </div>
        </div>

        {/* Font Zoom, Share, Copy & Print Controls */}
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="flex items-center overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1a1f29]">
            <button
              type="button"
              onClick={handleDecreaseFont}
              disabled={fontSizeIndex === 0}
              aria-label="লেখা ছোট করুন"
              title="লেখা ছোট করুন"
              className="cursor-pointer px-2.5 py-1.5 text-[13px] font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              অ-
            </button>
            <span className="h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
            <button
              type="button"
              onClick={handleIncreaseFont}
              disabled={fontSizeIndex === FONT_SIZES.length - 1}
              aria-label="লেখা বড় করুন"
              title="লেখা বড় করুন"
              className="cursor-pointer px-2.5 py-1.5 text-[13px] font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              অ+
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleShare("facebook")}
            aria-label="Facebook-এ শেয়ার করুন"
            title="Facebook"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#1877F2] text-white transition hover:opacity-90"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleShare("x")}
            aria-label="X-এ শেয়ার করুন"
            title="X"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#111827] text-white transition hover:opacity-90 dark:bg-slate-700"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.5L6.4 22H3.3l7.3-8.4L.8 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleShare("whatsapp")}
            aria-label="WhatsApp-এ শেয়ার করুন"
            title="WhatsApp"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#25D366] text-white transition hover:opacity-90"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.8 4.9-1.3A10 10 0 1 0 12 2Zm5.6 14.1c-.2.6-1.3 1.1-1.9 1.2-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-4.9-4.4-.2-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.2-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.5c-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l.6-.7c.2-.2.4-.2.6-.1l1.8.8c.2.1.4.2.5.4 0 .2 0 .8-.2 1.3Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="লিংক কপি করুন"
            title="লিংক কপি করুন"
            className="flex h-8 cursor-pointer items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700 transition hover:border-brand-green hover:text-brand-green dark:border-slate-700 dark:bg-[#1a1f29] dark:text-slate-200"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.5.5l2.5-2.5a5 5 0 0 0-7.1-7.1L11.5 5.3" />
              <path d="M14 11a5 5 0 0 0-7.5-.5L4 13a5 5 0 0 0 7.1 7.1l1.4-1.4" />
            </svg>
            <span>{copied ? "কপি হয়েছে" : "কপি"}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="প্রিন্ট করুন"
            title="প্রিন্ট করুন"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:border-brand-green hover:text-brand-green dark:border-slate-700 dark:bg-[#1a1f29] dark:text-slate-200"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
          </button>
        </div>
      </div>

      {/* Sharp-Cornered Hero Image + Caption */}
      <figure className="mt-5">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={article.image}
            alt={article.imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 70vw"
            className="object-cover object-center"
          />
        </div>
        <figcaption className="border-l-4 border-brand-green bg-slate-100/80 px-3.5 py-2 text-[14px] text-slate-600 dark:bg-[#1a1f29] dark:text-slate-300">
          {article.caption}
        </figcaption>
      </figure>

      {/* Article Body Copy */}
      {safeContentHtml ? (
        <div
          className="mt-6 space-y-5 font-normal leading-[1.88] text-[#1f2421] transition-all dark:text-slate-200"
          style={{ fontSize: `${bodyFontSize}px` }}
        >
          <div
            className="article-rich-content"
            dangerouslySetInnerHTML={{ __html: safeContentHtml }}
          />

          {article.quote && (
            <blockquote className="my-6 border-l-4 border-brand-red bg-[#F3FAF3] px-5 py-4 text-[18px] font-semibold italic leading-[1.65] text-[#141715] dark:bg-[#152019] dark:text-slate-100">
              “{article.quote}”
            </blockquote>
          )}

          <div className="my-6 print:hidden" aria-label="বিজ্ঞাপন">
            <AdBannerSlot
              ads={inlineAds}
              label="বিজ্ঞাপন"
              hint="৭২৮ × ৯০ ব্যানার স্পেস"
              className="min-h-[90px] py-4"
            />
          </div>
        </div>
      ) : (
        <div
          className="mt-6 space-y-5 font-normal leading-[1.88] text-[#1f2421] transition-all dark:text-slate-200"
          style={{ fontSize: `${bodyFontSize}px` }}
        >
          {article.paragraphs.map((paragraph, index) => (
            <div key={index} className="space-y-5">
              <p>{paragraph}</p>

              {/* Editorial Pull-Quote after 2nd paragraph */}
              {index === 1 && article.quote && (
                <blockquote className="my-6 border-l-4 border-brand-red bg-[#F3FAF3] px-5 py-4 text-[18px] font-semibold italic leading-[1.65] text-[#141715] dark:bg-[#152019] dark:text-slate-100">
                  “{article.quote}”
                </blockquote>
              )}

              {/* Mid-article Ad Banner Slot after 2nd paragraph */}
              {index === 1 && (
                <div className="my-6 print:hidden" aria-label="বিজ্ঞাপন">
                  <AdBannerSlot
                    ads={inlineAds}
                    label="বিজ্ঞাপন"
                    hint="৭২৮ × ৯০ ব্যানার স্পেস"
                    className="min-h-[90px] py-4"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
