import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import {
  INTERNATIONAL_BOTTOM_STORIES,
  INTERNATIONAL_LEAD_STORY,
  INTERNATIONAL_SIDE_STORIES,
  InternationalNewsItem,
} from "@/data/internationalNews";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

function SideHorizontalCard({ item }: { item: InternationalNewsItem }) {
  return (
    <article className="py-4 first:pt-0 last:pb-0">
      <Link href={item.href} className="group flex items-center gap-4">
        <div className="relative aspect-[16/10] w-[155px] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800 sm:w-[200px]">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="200px"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <h3 className="min-w-0 flex-1 text-[17px] font-bold leading-[1.42] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[18.5px]">
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

function BottomCard({ item }: { item: InternationalNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <h3 className="mt-3 text-[17px] font-bold leading-[1.42] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[18px]">
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

export default function InternationalSection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const allInternational: InternationalNewsItem[] = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      image: item.image,
      imageAlt: item.imageAlt,
      timeAgo: "সদ্য প্রকাশিত",
      href: item.href,
    })),
    INTERNATIONAL_LEAD_STORY,
    ...INTERNATIONAL_SIDE_STORIES,
    ...INTERNATIONAL_BOTTOM_STORIES,
  ]);
  const leadStory = allInternational[0];
  const sideStories = allInternational.slice(1, 4);
  const bottomStories = allInternational.slice(4, 7);

  return (
    <section
      id="international"
      aria-label="আন্তর্জাতিক"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="আন্তর্জাতিক" href="#international-all" />

      {/* Top Row: Left Featured Story + Right 3 Horizontal (Image Left, Text Right) */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-0">
        <article className="flex h-full flex-col lg:col-span-6 lg:border-r lg:border-slate-200 lg:pr-6 dark:lg:border-slate-800">
          <Link href={leadStory.href} className="group flex h-full flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800 lg:aspect-auto lg:flex-1">
              <Image
                src={leadStory.image}
                alt={leadStory.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <h3 className="mt-3.5 shrink-0 text-[22px] font-bold leading-[1.35] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 sm:text-[24px] xl:text-[26px]">
              {leadStory.title}
            </h3>
          </Link>
        </article>

        <div className="flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800 lg:col-span-6 lg:pl-6">
          {sideStories.map((item) => (
            <SideHorizontalCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {/* Horizontal Divider */}
      <div
        className="my-6 border-t border-slate-200 dark:border-slate-800"
        aria-hidden="true"
      />

      {/* Bottom Row: 3 Equal Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {bottomStories.map((item) => (
          <BottomCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
