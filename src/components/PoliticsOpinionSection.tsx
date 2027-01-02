import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import { dedupeByHref, type LiveArticleSummary } from "@/lib/liveArticles";

export default function PoliticsOpinionSection({
  livePolitics = [],
  liveOpinion = [],
}: {
  livePolitics?: LiveArticleSummary[];
  liveOpinion?: LiveArticleSummary[];
} = {}) {
  const politicsItems = dedupeByHref(
    livePolitics.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    }))
  ).slice(0, 4);
  const leadPolitics = politicsItems[0];
  const sidePolitics = politicsItems.slice(1);

  const opinionItems = dedupeByHref(
    liveOpinion.map((item) => ({
      id: item.id,
      title: item.title,
      author: item.reporter || "নিজস্ব প্রতিবেদক",
      role: "মতামত",
      initials: (item.reporter || "ম").trim().charAt(0),
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    }))
  ).slice(0, 5);

  if (!leadPolitics && opinionItems.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="রাজনীতি ও মতামত"
      className="mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: রাজনীতি */}
        {leadPolitics && (
          <div
            id="politics"
            className={`scroll-mt-20 ${opinionItems.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}`}
          >
            <SectionHeader title="রাজনীতি" href="/#politics" />

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Lead Politics Card */}
              <article className="md:col-span-6">
                <Link href={leadPolitics.href} className="group block">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                    <Image
                      src={leadPolitics.image}
                      alt={leadPolitics.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 30vw"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="mt-3 text-[19px] font-bold leading-[1.38] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[20px]">
                    {leadPolitics.title}
                  </h3>
                </Link>
              </article>

              {/* Compact Horizontal Politics Cards */}
              {sidePolitics.length > 0 && (
                <div className="flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800 md:col-span-6">
                  {sidePolitics.map((item) => (
                    <article key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <Link href={item.href} className="group flex items-center gap-3.5">
                        <div className="relative aspect-[16/10] w-[124px] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800 sm:w-[136px]">
                          <Image
                            src={item.image}
                            alt={item.imageAlt}
                            fill
                            sizes="136px"
                            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        </div>
                        <h3 className="min-w-0 flex-1 text-[15.5px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[16px]">
                          {item.title}
                        </h3>
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Column: মতামত */}
        {opinionItems.length > 0 && (
          <div
            id="opinion"
            className={`scroll-mt-20 ${leadPolitics ? "lg:col-span-5" : "lg:col-span-12"}`}
          >
            <SectionHeader title="মতামত" href="/#opinion" />

            <div className="mt-5 divide-y divide-slate-200 border border-[#026B06]/20 bg-[#F7FBF7] px-4 py-1 dark:divide-white/10 dark:border-[#026B06]/35 dark:bg-[#141c17]">
              {opinionItems.map((item) => (
                <article key={item.id} className="py-3.5">
                  <Link href={item.href} className="group flex items-start gap-3.5">
                    <div className="relative aspect-[16/10] w-[108px] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800 sm:w-[116px]">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        sizes="116px"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[16px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[16.5px]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13.5px] font-semibold text-brand-green dark:text-emerald-400">
                        {item.author}
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          {" "}
                          • {item.role}
                        </span>
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
