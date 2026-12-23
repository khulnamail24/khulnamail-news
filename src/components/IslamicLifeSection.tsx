import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import {
  ISLAMIC_BOTTOM_STORIES,
  ISLAMIC_LEAD_STORY,
  ISLAMIC_TOP_STORIES,
  IslamicNewsItem,
} from "@/data/islamicLifeNews";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

function IslamicCard({ item }: { item: IslamicNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <h3 className="mt-2 text-[16px] font-bold leading-[1.38] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17px]">
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

export default function IslamicLifeSection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const allIslamic: IslamicNewsItem[] = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      image: item.image,
      imageAlt: item.imageAlt,
      timeAgo: "সদ্য প্রকাশিত",
      href: item.href,
    })),
    ISLAMIC_LEAD_STORY,
    ...ISLAMIC_TOP_STORIES,
    ...ISLAMIC_BOTTOM_STORIES,
  ]);
  const leadStory = allIslamic[0];
  const rightStories = allIslamic.slice(1, 5);

  return (
    <section
      id="islam"
      aria-label="ইসলামী জীবন"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="ইসলাম ও জীবন" href="/#islam" />

      {/* 2-Column Asymmetric Grid (Equal Height Aligned Flush) */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left Column: 1 Large Featured Story */}
        <article className="flex h-full flex-col lg:col-span-6">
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

            <h3 className="mt-3 shrink-0 text-[22px] font-bold leading-[1.35] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 sm:text-[25px] xl:text-[27px]">
              {leadStory.title}
            </h3>
          </Link>
        </article>

        {/* Right Column: 2x2 Side-by-Side Grid */}
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 lg:col-span-6">
          {rightStories.map((item) => (
            <IslamicCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
