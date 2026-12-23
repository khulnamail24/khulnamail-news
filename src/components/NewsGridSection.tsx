import Image from "next/image";
import Link from "next/link";
import SidebarWidgetArea from "@/components/SidebarWidgetArea";
import {
  CENTER_COLUMN_NEWS,
  GridNewsItem,
  LEFT_COLUMN_NEWS,
} from "@/data/featuredGridNews";
import type { LiveAdsBySlot } from "@/lib/liveAds";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

function OuterVerticalCard({ item }: { item: GridNewsItem }) {
  return (
    <article className="py-4 first:pt-0 last:pb-0">
      <Link href={item.href} className="group block max-w-[354px]">
        <div className="relative aspect-[354/201] w-full max-w-[354px] overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="354px"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <h2 className="mt-2.5 text-[17px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[18px]">
          {item.title}
        </h2>
      </Link>
    </article>
  );
}

function CenterCompactCard({ item }: { item: GridNewsItem }) {
  return (
    <article className="py-3.5 first:pt-0 last:pb-0">
      <Link href={item.href} className="group flex items-start gap-3.5">
        <div className="relative aspect-[354/201] w-[132px] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800 sm:w-[148px]">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="148px"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <h2 className="text-[15.5px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[16.5px]">
          {item.title}
        </h2>
      </Link>
    </article>
  );
}

export default function NewsGridSection({
  liveFeatured = [],
  liveAds = {},
}: {
  liveFeatured?: LiveArticleSummary[];
  liveAds?: LiveAdsBySlot;
} = {}) {
  const combined: GridNewsItem[] = dedupeByHref([
    ...liveFeatured.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    })),
    ...LEFT_COLUMN_NEWS,
    ...CENTER_COLUMN_NEWS,
  ]);
  const leftItems = combined.slice(0, 3);
  const centerItems = combined.slice(3, 9);

  return (
    <section
      aria-label="নির্বাচিত সংবাদ ও বিজ্ঞাপন"
      className="mx-auto w-full max-w-[1440px] px-4 pb-10 sm:px-6 lg:px-8"
    >
      <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[374px_minmax(0,1fr)_340px] lg:gap-0 xl:grid-cols-[374px_minmax(0,1fr)_360px]">
          {/* Left Column: 3 Cards with exact 354x201 image */}
          <div className="flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800 lg:pr-5">
            {leftItems.map((item) => (
              <OuterVerticalCard key={item.id} item={item} />
            ))}
          </div>

          {/* Center Column: 6 Compact Horizontal Cards */}
          <div className="flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800 lg:border-x lg:border-slate-200 lg:px-5 dark:lg:border-slate-800">
            {centerItems.map((item) => (
              <CenterCompactCard key={item.id} item={item} />
            ))}
          </div>

          {/* Right Column: Ads & Widget Sidebar */}
          <aside aria-label="বিজ্ঞাপন ও উইজেট" className="lg:pl-5">
            <SidebarWidgetArea liveAds={liveAds} />
          </aside>
        </div>
      </div>
    </section>
  );
}
