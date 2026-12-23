import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import { BANGLADESH_NEWS } from "@/data/extraCategoriesNews";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

export default function BangladeshSection({
  liveItems = [],
}: {
  liveItems?: LiveArticleSummary[];
} = {}) {
  const items = dedupeByHref([
    ...liveItems.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    })),
    ...BANGLADESH_NEWS,
  ]).slice(0, BANGLADESH_NEWS.length);

  return (
    <section
      id="bangladesh"
      aria-label="বাংলাদেশ"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <SectionHeader title="বাংলাদেশ" href="/#bangladesh" />

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article key={item.id} className="group flex flex-col">
            <Link href={item.href} className="block">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-2.5 text-[16.5px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17.5px]">
                {item.title}
              </h3>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
