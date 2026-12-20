import Image from "next/image";
import Link from "next/link";
import {
  ISLAMIC_BOTTOM_STORIES,
  ISLAMIC_LEAD_STORY,
  ISLAMIC_TOP_STORIES,
  IslamicNewsItem,
} from "@/data/islamicLifeNews";

function IslamicCard({ item }: { item: IslamicNewsItem }) {
  return (
    <article className="group flex flex-col">
      <Link href={item.href} className="block">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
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

export default function IslamicLifeSection() {
  const rightStories = [...ISLAMIC_TOP_STORIES, ...ISLAMIC_BOTTOM_STORIES];

  return (
    <section
      id="islam"
      aria-label="ইসলামী জীবন"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      {/* Section Header */}
      <div className="relative flex items-center justify-between border-b border-slate-200 pb-2.5 dark:border-slate-800">
        <Link
          href="#islam-all"
          className="inline-flex items-center gap-1.5 text-[24px] font-bold leading-none text-[#141715] transition-colors hover:text-brand-green dark:text-slate-100 dark:hover:text-emerald-400 xl:text-[26px]"
        >
          <span>ইসলামী জীবন</span>
          <span className="text-brand-green dark:text-emerald-400" aria-hidden="true">
            &raquo;
          </span>
        </Link>

        {/* Brand Dual-Color Underline */}
        <span
          className="absolute bottom-[-1px] left-0 h-[3px] w-28 bg-[linear-gradient(90deg,#026B06_0%,#026B06_65%,#E60000_65%,#E60000_100%)]"
          aria-hidden="true"
        />
      </div>

      {/* 2-Column Asymmetric Grid (Equal Height Aligned Flush) */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left Column: 1 Large Featured Story */}
        <article className="flex h-full flex-col lg:col-span-6">
          <Link href={ISLAMIC_LEAD_STORY.href} className="group flex h-full flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800 lg:aspect-auto lg:flex-1">
              <Image
                src={ISLAMIC_LEAD_STORY.image}
                alt={ISLAMIC_LEAD_STORY.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <h3 className="mt-3 shrink-0 text-[22px] font-bold leading-[1.35] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 sm:text-[25px] xl:text-[27px]">
              {ISLAMIC_LEAD_STORY.title}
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
