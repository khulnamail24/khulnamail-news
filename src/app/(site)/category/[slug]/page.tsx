import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import AdBannerSlot from "@/components/AdBannerSlot";
import SectionHeader from "@/components/SectionHeader";
import SidebarNewsTabs from "@/components/SidebarNewsTabs";
import { isTopNewsCategory, TOP_NEWS_CATEGORY } from "@/lib/adminConstants";
import { getLiveActiveAds } from "@/lib/liveAds";
import { connectToDatabase } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import { CategoryNav } from "@/models/CategoryNav";

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function CategorySkeleton() {
  return (
    <div className="min-w-0 animate-pulse space-y-5">
      <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="space-y-2.5">
            <div className="aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-11/12 bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-2/3 bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decoded = safeDecode(slug);

  let categoryName = decoded;
  let articles: Array<{
    slug: string;
    title: string;
    image: string;
    imageAlt: string;
    district?: string;
  }> = [];

  try {
    await io();
    await connectToDatabase();

    const catDoc = await CategoryNav.findOne({
      $or: [{ slug: decoded }, { slug }, { name: decoded }],
    }).lean();

    if (catDoc) {
      categoryName = catDoc.name;
    } else if (decoded === "top-news") {
      categoryName = TOP_NEWS_CATEGORY;
    }

    const isTop =
      decoded === "top-news" || isTopNewsCategory(categoryName);

    const articleQuery = isTop
      ? {
          isPublished: true,
          $or: [
            { category: { $in: ["Top News", "টপ নিউজ"] } },
            { categories: { $in: ["Top News", "টপ নিউজ"] } },
            { section: { $in: ["lead", "featured"] } },
            { homeOrder: { $exists: true, $ne: null } },
          ],
        }
      : {
          isPublished: true,
          $or: [{ category: categoryName }, { categories: categoryName }],
        };

    const docs = await Article.find(articleQuery)
      .sort(
        isTop
          ? { homeOrder: 1, createdAt: -1 }
          : { categoryOrder: 1, createdAt: -1 }
      )
      .limit(48)
      .lean();

    articles = docs.map((d) => ({
      slug: d.slug,
      title: d.title,
      image: d.image,
      imageAlt: d.imageAlt || d.title,
      district: d.district || undefined,
    }));
  } catch {
    // Graceful empty fallback if MongoDB is temporarily unreachable
  }

  return (
    <section className="min-w-0">
      <SectionHeader title={categoryName} href="/" moreLabel="হোম" />

      {articles.length === 0 ? (
        <div className="mt-6 border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#1a1f29]">
          <p className="text-[18px] font-bold text-[#141715] dark:text-white">
            “{categoryName}” বিভাগে এখনো কোনো প্রকাশিত সংবাদ নেই
          </p>
          <p className="mt-1.5 text-[14.5px] text-slate-500 dark:text-slate-400">
            নতুন সংবাদ প্রকাশ করলে সেগুলো এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।
          </p>
          <Link
            href="/"
            className="mt-5 inline-block bg-brand-green px-5 py-2 text-[14px] font-bold text-white transition hover:bg-brand-green-deep"
          >
            হোমপেজে ফিরে যান
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((item) => (
            <article key={item.slug} className="group flex flex-col">
              <Link
                href={`/news/${encodeURIComponent(item.slug)}`}
                className="block"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 28vw"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  {item.district && (
                    <span className="absolute left-2 top-2 bg-brand-red px-2 py-0.5 text-[11.5px] font-bold text-white">
                      {item.district}
                    </span>
                  )}
                </div>
                <h2 className="mt-2.5 text-[17px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400">
                  {item.title}
                </h2>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

async function CategorySidebarAd() {
  const liveAds = await getLiveActiveAds();
  return (
    <AdBannerSlot
      ads={liveAds["article-sidebar"]}
      label="বিজ্ঞাপন"
      hint="৩০০ × ২৫০ ব্যানার স্পেস"
      className="min-h-[250px]"
    />
  );
}

export default function CategoryArchivePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
          <Suspense fallback={<CategorySkeleton />}>
            <CategoryContent params={params} />
          </Suspense>

          <div className="flex flex-col gap-6">
            <SidebarNewsTabs />
            <Suspense
              fallback={
                <AdBannerSlot
                  label="বিজ্ঞাপন"
                  hint="৩০০ × ২৫০ ব্যানার স্পেস"
                  className="min-h-[250px]"
                />
              }
            >
              <CategorySidebarAd />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
