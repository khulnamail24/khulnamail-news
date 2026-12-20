import Image from "next/image";
import Link from "next/link";
import {
  ECONOMY_GRID_STORIES,
  ECONOMY_LEAD_STORY,
  EconomyNewsItem,
} from "@/data/economyNews";

function EconomyCard({ item }: { item: EconomyNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800">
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

export default function EconomySection() {
  const topPair = ECONOMY_GRID_STORIES.slice(0, 2);
  const bottomPair = ECONOMY_GRID_STORIES.slice(2, 4);

  return (
    <section
      id="economy"
      aria-label="অর্থনীতি"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      {/* Centered Header with Side Rules */}
      <div className="mb-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
        <h2 className="shrink-0 text-[22px] font-bold leading-none text-brand-green dark:text-emerald-400 xl:text-[24px]">
          অর্থনীতি
        </h2>
        <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
      </div>

      {/* 2-Part Editorial Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-0">
        {/* Left Featured Story */}
        <article className="flex h-full flex-col lg:col-span-5 lg:border-r lg:border-slate-200 lg:pr-6 dark:lg:border-slate-800">
          <Link href={ECONOMY_LEAD_STORY.href} className="group flex h-full flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800 lg:aspect-auto lg:flex-1">
              <Image
                src={ECONOMY_LEAD_STORY.image}
                alt={ECONOMY_LEAD_STORY.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <h3 className="mt-3.5 shrink-0 text-[22px] font-bold leading-[1.35] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[25px]">
              {ECONOMY_LEAD_STORY.title}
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

      {/* Bottom-Right More Link */}
      <div className="mt-4 flex justify-end">
        <Link
          href="#economy-all"
          aria-label="অর্থনীতির আরও খবর"
          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-brand-green transition hover:bg-brand-green/10 hover:text-brand-red dark:text-emerald-400"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
