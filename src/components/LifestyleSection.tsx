import Image from "next/image";
import Link from "next/link";
import {
  LIFESTYLE_GRID_STORIES,
  LIFESTYLE_LEAD_STORY,
  LifestyleNewsItem,
} from "@/data/lifestyleNews";

function LifestyleCard({ item }: { item: LifestyleNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800">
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

export default function LifestyleSection() {
  const topRow = LIFESTYLE_GRID_STORIES.slice(0, 3);
  const bottomRow = LIFESTYLE_GRID_STORIES.slice(3, 6);

  return (
    <section
      id="lifestyle"
      aria-label="জীবনযাপন"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      {/* Header Row */}
      <div className="border-b border-brand-red/35 pb-2.5 dark:border-red-500/35">
        <Link
          href="#lifestyle-all"
          className="inline-flex items-center gap-1.5 text-[24px] font-bold leading-none text-[#141715] transition-colors hover:text-brand-red dark:text-slate-100 dark:hover:text-red-400 xl:text-[26px]"
        >
          <span>জীবনযাপন</span>
          <svg
            viewBox="0 0 20 20"
            className="h-5 w-5 text-brand-red"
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
      </div>

      {/* Main 2-Part Grid: Left Tall Portrait + Right 3x2 Cards */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left Portrait Lead Card */}
        <article className="flex flex-col lg:col-span-3">
          <Link
            href={LIFESTYLE_LEAD_STORY.href}
            className="group flex h-full flex-col"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800 lg:aspect-auto lg:flex-1">
              <Image
                src={LIFESTYLE_LEAD_STORY.image}
                alt={LIFESTYLE_LEAD_STORY.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 25vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <h3 className="mt-2.5 shrink-0 text-[17px] font-bold leading-[1.38] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[18px]">
              {LIFESTYLE_LEAD_STORY.title}
            </h3>
          </Link>
        </article>

        {/* Right 3x2 Grid */}
        <div className="flex flex-col gap-5 lg:col-span-9">
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {topRow.map((item) => (
              <LifestyleCard key={item.id} item={item} />
            ))}
          </div>

          <div
            className="hidden border-t border-slate-200 dark:border-slate-800 lg:block"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {bottomRow.map((item) => (
              <LifestyleCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
