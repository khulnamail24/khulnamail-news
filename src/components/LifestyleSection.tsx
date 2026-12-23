import Image from "next/image";
import Link from "next/link";
import AdBannerSlot from "@/components/AdBannerSlot";
import SectionHeader from "@/components/SectionHeader";
import {
  LIFESTYLE_GRID_STORIES,
  LIFESTYLE_LEAD_STORY,
  LifestyleNewsItem,
} from "@/data/lifestyleNews";
import type { LiveAdsBySlot } from "@/lib/liveAds";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

function LifestyleCard({ item }: { item: LifestyleNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 24vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <h3 className="mt-2.5 text-[16px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17px]">
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

export default function LifestyleSection({
  liveItems = [],
  liveAds = {},
}: {
  liveItems?: LiveArticleSummary[];
  liveAds?: LiveAdsBySlot;
} = {}) {
  const allLifestyle: LifestyleNewsItem[] = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    })),
    LIFESTYLE_LEAD_STORY,
    ...LIFESTYLE_GRID_STORIES,
  ]);
  const leadStory = allLifestyle[0];
  const topRow = allLifestyle.slice(1, 3);
  const bottomRow = allLifestyle.slice(3, 5);

  return (
    <section
      id="lifestyle"
      aria-label="জীবনযাপন"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="লাইফ স্টাইল" href="/#lifestyle" />

      {/* Main 3-Part Grid: Left Tall Portrait + Middle 2x2 Cards + Right 2 Ad Spaces */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left Portrait Lead Card */}
        <article className="flex flex-col lg:col-span-3">
          <Link
            href={leadStory.href}
            className="group flex h-full flex-col"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-200 dark:bg-slate-800 lg:aspect-auto lg:flex-1">
              <Image
                src={leadStory.image}
                alt={leadStory.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 25vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <h3 className="mt-2.5 shrink-0 text-[17px] font-bold leading-[1.38] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[18px]">
              {leadStory.title}
            </h3>
          </Link>
        </article>

        {/* Middle 2x2 Grid */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            {topRow.map((item) => (
              <LifestyleCard key={item.id} item={item} />
            ))}
          </div>

          <div
            className="hidden border-t border-slate-200 dark:border-slate-800 lg:block"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            {bottomRow.map((item) => (
              <LifestyleCard key={item.id} item={item} />
            ))}
          </div>
        </div>

        {/* Right Ad Space Column */}
        <div className="flex flex-col gap-5 lg:col-span-3">
          <AdBannerSlot
            ads={liveAds["home-lifestyle-1"]}
            label="বিজ্ঞাপন স্পেস"
            hint="৩০০ × ২৫০ ব্যানার"
            className="min-h-[250px] flex-1"
          />
          <AdBannerSlot
            ads={liveAds["home-lifestyle-2"]}
            label="বিজ্ঞাপন স্পেস"
            hint="৩০০ × ২৫০ ব্যানার"
            className="min-h-[250px] flex-1"
          />
        </div>
      </div>
    </section>
  );
}
