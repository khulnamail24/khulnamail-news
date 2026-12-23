import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import {
  SPORTS_BOTTOM_STORIES,
  SPORTS_GRID_STORIES,
  SPORTS_LEAD_STORY,
  SportsNewsItem,
} from "@/data/sportsNews";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

function SportsCard({
  item,
  compact = false,
}: {
  item: SportsNewsItem;
  compact?: boolean;
}) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes={
              compact
                ? "(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            }
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <h3
          className={`mt-2.5 font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 ${
            compact
              ? "text-[15px] xl:text-[16px]"
              : "text-[16px] xl:text-[17px]"
          }`}
        >
          {item.title}
        </h3>
      </Link>
    </article>
  );
}

export default function SportsSection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const allSports: SportsNewsItem[] = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    })),
    SPORTS_LEAD_STORY,
    ...SPORTS_GRID_STORIES,
    ...SPORTS_BOTTOM_STORIES,
  ]);
  const leadStory = allSports[0];
  const gridStories = allSports.slice(1, 5);
  const bottomStories = allSports.slice(5, 10);

  return (
    <section
      id="sports"
      aria-label="স্পোর্টস"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="মাঠে ময়দানে" href="/#sports" />

      {/* Top Bento Row: Big Overlay Lead (Left) + 2x2 Grid (Right) */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Big Lead Story */}
        <article className="lg:col-span-6">
          <Link
            href={leadStory.href}
            className="group relative block h-[300px] w-full overflow-hidden bg-slate-900 sm:h-[380px] lg:h-full lg:min-h-[430px]"
          >
            <Image
              src={leadStory.image}
              alt={leadStory.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />

            {/* Bottom Dark Gradient Overlay */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/90 via-black/45 to-transparent"
              aria-hidden="true"
            />

            <h3 className="absolute inset-x-0 bottom-0 p-5 text-[22px] font-bold leading-[1.35] text-white drop-shadow-md transition-colors group-hover:text-emerald-200 sm:p-6 sm:text-[26px] xl:text-[28px]">
              {leadStory.title}
            </h3>
          </Link>
        </article>

        {/* Right 2x2 Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
          {gridStories.map((item) => (
            <SportsCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {/* Bottom 5-Card Row */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {bottomStories.map((item) => (
          <SportsCard key={item.id} item={item} compact />
        ))}
      </div>
    </section>
  );
}
