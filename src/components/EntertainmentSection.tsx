import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import { ENTERTAINMENT_NEWS } from "@/data/extraCategoriesNews";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

export default function EntertainmentSection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const allItems = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    })),
    ...ENTERTAINMENT_NEWS,
  ]);
  const lead = allItems[0];
  const gridItems = allItems.slice(1, 5);

  return (
    <section
      id="entertainment"
      aria-label="বিনোদন"
      className="mx-auto w-full max-w-[1440px] scroll-mt-20 px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="বিনোদন" href="/#entertainment" />

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Overlay Lead Card */}
        <article className="lg:col-span-6">
          <Link
            href={lead.href}
            className="group relative block h-[290px] w-full overflow-hidden bg-slate-900 sm:h-[360px] lg:h-full lg:min-h-[410px]"
          >
            <Image
              src={lead.image}
              alt={lead.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/90 via-black/45 to-transparent"
              aria-hidden="true"
            />
            <h3 className="absolute inset-x-0 bottom-0 p-5 text-[22px] font-bold leading-[1.35] text-white drop-shadow-md transition-colors group-hover:text-emerald-200 sm:p-6 sm:text-[25px] xl:text-[27px]">
              {lead.title}
            </h3>
          </Link>
        </article>

        {/* Right 2x2 Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
          {gridItems.map((item) => (
            <article key={item.id} className="group flex flex-col">
              <Link href={item.href} className="block">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-2.5 text-[16px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17px]">
                  {item.title}
                </h3>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
