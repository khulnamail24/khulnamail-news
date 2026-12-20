import Image from "next/image";
import Link from "next/link";
import {
  SPORTS_BOTTOM_STORIES,
  SPORTS_GRID_STORIES,
  SPORTS_LEAD_STORY,
  SportsNewsItem,
} from "@/data/sportsNews";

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
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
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

export default function SportsSection() {
  return (
    <section
      id="sports"
      aria-label="স্পোর্টস"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      {/* Section Header */}
      <div className="relative flex items-center justify-between border-b border-slate-200 pb-2.5 dark:border-slate-800">
        <h2 className="text-[24px] font-bold leading-none text-[#141715] dark:text-slate-100 xl:text-[26px]">
          স্পোর্টস
        </h2>

        <Link
          href="#sports-all"
          className="inline-flex items-center gap-1 text-[15px] font-semibold text-slate-600 transition-colors hover:text-brand-red dark:text-slate-300 dark:hover:text-red-400"
        >
          <span>আরও পড়ুন</span>
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4 text-brand-red"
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

        {/* Brand Dual-Color Underline */}
        <span
          className="absolute bottom-[-1px] left-0 h-[3px] w-20 bg-[linear-gradient(90deg,#026B06_0%,#026B06_50%,#E60000_50%,#E60000_100%)]"
          aria-hidden="true"
        />
      </div>

      {/* Top Bento Row: Big Overlay Lead (Left) + 2x2 Grid (Right) */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Big Lead Story */}
        <article className="lg:col-span-6">
          <Link
            href={SPORTS_LEAD_STORY.href}
            className="group relative block h-[300px] w-full overflow-hidden rounded-lg bg-slate-900 sm:h-[380px] lg:h-full lg:min-h-[430px]"
          >
            <Image
              src={SPORTS_LEAD_STORY.image}
              alt={SPORTS_LEAD_STORY.imageAlt}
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
              {SPORTS_LEAD_STORY.title}
            </h3>
          </Link>
        </article>

        {/* Right 2x2 Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
          {SPORTS_GRID_STORIES.map((item) => (
            <SportsCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {/* Bottom 5-Card Row */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {SPORTS_BOTTOM_STORIES.map((item) => (
          <SportsCard key={item.id} item={item} compact />
        ))}
      </div>
    </section>
  );
}
