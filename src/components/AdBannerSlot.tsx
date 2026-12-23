import Image from "next/image";
import type { LiveAdItem } from "@/lib/liveAds";

interface AdBannerSlotProps {
  ads?: LiveAdItem[];
  label?: string;
  hint?: string;
  className?: string;
  hideWhenEmpty?: boolean;
}

export default function AdBannerSlot({
  ads = [],
  label = "বিজ্ঞাপন",
  hint = "৩০০ × ২৫০ ব্যানার স্পেস",
  className = "",
  hideWhenEmpty = false,
}: AdBannerSlotProps) {
  if (ads.length === 0) {
    if (hideWhenEmpty) return null;

    return (
      <div
        className={`flex w-full flex-col items-center justify-center border border-dashed border-slate-300 bg-slate-100/80 px-4 py-6 text-center dark:border-slate-700 dark:bg-[#1a1f29] ${className}`}
      >
        <span className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
          {hint}
        </span>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {ads.map((ad) => {
        const banner = (
          <div className="relative w-full overflow-hidden border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1a1f29]">
            <span className="absolute right-0 top-0 z-10 bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
              বিজ্ঞাপন
            </span>
            <Image
              src={ad.image}
              alt={ad.altText || ad.title}
              width={1200}
              height={400}
              className="block h-auto w-full object-contain"
            />
          </div>
        );

        if (ad.linkUrl) {
          return (
            <a
              key={ad.id}
              href={ad.linkUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              aria-label={ad.title}
              className="block transition-opacity hover:opacity-95"
            >
              {banner}
            </a>
          );
        }

        return <div key={ad.id}>{banner}</div>;
      })}
    </div>
  );
}
