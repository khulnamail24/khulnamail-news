import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import type { CategoryNewsItem } from "@/data/extraCategoriesNews";

export interface CategoryColumnConfig {
  id: string;
  title: string;
  href: string;
  items: CategoryNewsItem[];
}

export default function CategoryTrioSection({
  columns,
}: {
  columns: [CategoryColumnConfig, CategoryColumnConfig, CategoryColumnConfig];
}) {
  const visibleColumns = columns.filter((col) => col.items.length > 0);
  if (visibleColumns.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8">
      <div
        className={`grid grid-cols-1 gap-8 lg:gap-7 ${
          visibleColumns.length === 1
            ? "lg:grid-cols-1"
            : visibleColumns.length === 2
              ? "lg:grid-cols-2"
              : "lg:grid-cols-3"
        }`}
      >
        {visibleColumns.map((column) => {
          const lead = column.items[0];
          const rest = column.items.slice(1, 4);

          return (
            <div key={column.id} id={column.id} className="scroll-mt-20">
              <SectionHeader title={column.title} href={column.href} />

              {/* Top Featured Story */}
              {lead && (
                <article className="mt-5 pb-4">
                  <Link href={lead.href} className="group block">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <Image
                        src={lead.image}
                        alt={lead.imageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-2.5 text-[17.5px] font-bold leading-[1.38] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[18.5px]">
                      {lead.title}
                    </h3>
                  </Link>
                </article>
              )}

              {/* 3 Compact Horizontal Stories */}
              <div className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {rest.map((item) => (
                  <article key={item.id} className="py-3.5 last:pb-0">
                    <Link href={item.href} className="group flex items-center gap-3">
                      <div className="relative aspect-[16/10] w-[112px] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800 sm:w-[122px]">
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          sizes="122px"
                          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <h3 className="min-w-0 flex-1 text-[15px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[15.5px]">
                        {item.title}
                      </h3>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
