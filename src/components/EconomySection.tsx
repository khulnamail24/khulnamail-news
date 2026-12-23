import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import {
  ECONOMY_GRID_STORIES,
  ECONOMY_LEAD_STORY,
  EconomyNewsItem,
} from "@/data/economyNews";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

function EconomyCard({ item }: { item: EconomyNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <h3 className="mt-2.5 text-[16.5px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17.5px]">
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

export default function EconomySection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const allEconomy: EconomyNewsItem[] = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      image: item.image,
      imageAlt: item.imageAlt,
      timeAgo: "সদ্য প্রকাশিত",
      href: item.href,
    })),
    ECONOMY_LEAD_STORY,
    ...ECONOMY_GRID_STORIES,
  ]);
  const leadStory = allEconomy[0];
  const topPair = allEconomy.slice(1, 3);
  const bottomPair = allEconomy.slice(3, 5);

  return (
    <section
      id="economy"
      aria-label="অর্থনীতি"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="অর্থ ও বানিজ্য" href="/#economy" />

      {/* 2-Part Editorial Grid */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-0">
        {/* Left Featured Story */}
        <article className="flex h-full flex-col lg:col-span-5 lg:border-r lg:border-slate-200 lg:pr-6 dark:lg:border-slate-800">
          <Link href={leadStory.href} className="group flex h-full flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800 lg:aspect-auto lg:flex-1">
              <Image
                src={leadStory.image}
                alt={leadStory.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <h3 className="mt-3.5 shrink-0 text-[22px] font-bold leading-[1.35] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[25px]">
              {leadStory.title}
            </h3>
          </Link>
        </article>

        {/* Right 2x2 Grid with Hairline Dividers */}
        <div className="flex flex-col gap-5 lg:col-span-7 lg:pl-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-slate-200 dark:sm:divide-slate-800">
            {topPair.map((item, index) => (
              <div
                key={item.id}
                className={index === 0 ? "sm:pr-5" : "sm:pl-5"}
              >
                <EconomyCard item={item} />
              </div>
            ))}
          </div>

          <div
            className="border-t border-slate-200 dark:border-slate-800"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-slate-200 dark:sm:divide-slate-800">
            {bottomPair.map((item, index) => (
              <div
                key={item.id}
                className={index === 0 ? "sm:pr-5" : "sm:pl-5"}
              >
                <EconomyCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
