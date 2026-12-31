import type { Metadata } from "next";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import ArchiveWidget from "@/components/ArchiveWidget";
import PrayerTimesWidget from "@/components/PrayerTimesWidget";
import SectionHeader from "@/components/SectionHeader";
import { normalizeCategories } from "@/lib/adminConstants";
import { getLivePublishedArticles, type LiveArticleSummary } from "@/lib/liveArticles";
import { connectToDatabase } from "@/lib/mongodb";
import {
  formatIsoDateBangla,
  getDhakaDateParts,
  toBanglaDigits,
} from "@/lib/prayerTimes";
import { Article } from "@/models/Article";

export const metadata: Metadata = {
  title: "সংবাদ আর্কাইভ | খুলনা মেইল",
  description:
    "তারিখ অনুযায়ী খুলনা মেইলের সংরক্ষিত সকল সংবাদ দেখুন ও পড়ুন।",
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

async function getArchivedArticlesByDate(
  isoDate: string
): Promise<LiveArticleSummary[]> {
  try {
    await io();
    await connectToDatabase();

    const startUtc = new Date(`${isoDate}T00:00:00+06:00`);
    const endUtc = new Date(`${isoDate}T23:59:59.999+06:00`);

    if (
      Number.isNaN(startUtc.getTime()) ||
      Number.isNaN(endUtc.getTime())
    ) {
      return [];
    }

    const docs = await Article.find({
      isPublished: true,
      createdAt: { $gte: startUtc, $lte: endUtc },
    })
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();

    return docs.map((doc) => ({
      id: `archive-${String(doc._id)}`,
      slug: doc.slug,
      title: doc.title,
      summary:
        Array.isArray(doc.paragraphs) && doc.paragraphs[0]
          ? doc.paragraphs[0]
          : doc.title,
      category: doc.category,
      categories: normalizeCategories(doc.categories, doc.category),
      categoryHref: doc.categoryHref || "/#top",
      district: doc.district || undefined,
      section: doc.section || "general",
      image: doc.image,
      imageAlt: doc.imageAlt || doc.title,
      reporter: doc.reporter || "নিজস্ব প্রতিবেদক, খুলনা",
      publishedAt: doc.publishedAt || "",
      href: `/news/${encodeURIComponent(doc.slug)}`,
    }));
  } catch {
    return [];
  }
}

function ArchiveSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]" aria-busy="true">
      <div className="animate-pulse space-y-5">
        <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800" />
        <div className="h-10 w-72 bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-2 border border-slate-200 p-2 dark:border-slate-800">
              <div className="aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
      <div className="animate-pulse space-y-5">
        <div className="h-72 w-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 w-full bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

function ArchiveCard({ article }: { article: LiveArticleSummary }) {
  return (
    <article className="group flex flex-col border border-slate-200 bg-white transition hover:border-brand-green dark:border-slate-700 dark:bg-[#1a1f29] dark:hover:border-emerald-500">
      <Link href={article.href} className="flex h-full flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <Image
            src={article.image}
            alt={article.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-0 left-0 bg-brand-green px-2 py-0.5 text-[11px] font-bold text-white">
            {article.category}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-3">
          <h3 className="line-clamp-2 text-[17px] font-bold leading-snug text-slate-900 transition group-hover:text-brand-red dark:text-slate-100 dark:group-hover:text-red-400">
            {article.title}
          </h3>
          {article.publishedAt && (
            <p className="mt-auto pt-2 text-[12px] text-slate-500 dark:text-slate-400">
              {article.publishedAt}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}

async function ArchiveContent({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  await io();
  const resolved = await searchParams;
  const today = getDhakaDateParts();
  const rawDate = typeof resolved.date === "string" ? resolved.date.trim() : "";
  const selectedDate = ISO_DATE_RE.test(rawDate) ? rawDate : today.isoDate;

  const archivedArticles = await getArchivedArticlesByDate(selectedDate);
  const recentArticles =
    archivedArticles.length === 0 ? await getLivePublishedArticles(12) : [];

  const formattedDate = formatIsoDateBangla(selectedDate) || today.formattedDateBn;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Main Archive Column */}
      <div className="min-w-0">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="mb-3 flex flex-wrap items-center gap-1.5 text-[14px] font-medium text-slate-500 dark:text-slate-400"
        >
          <Link
            href="/"
            className="transition hover:text-brand-green dark:hover:text-emerald-400"
          >
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-brand-green dark:text-emerald-400">
            আর্কাইভ
          </span>
        </nav>

        <SectionHeader
          title="সংবাদ আর্কাইভ"
          href="/"
          moreLabel="হোমে ফিরুন"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-[#1a1f29]">
          <div>
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              নির্বাচিত তারিখ
            </p>
            <h1 className="text-[20px] font-bold text-slate-900 dark:text-white">
              {formattedDate}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-brand-green bg-emerald-50 px-2.5 py-1 text-[13px] font-bold text-brand-green dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300">
              মোট {toBanglaDigits(archivedArticles.length)} টি সংবাদ
            </span>

            {selectedDate !== today.isoDate && (
              <Link
                href={`/archive?date=${encodeURIComponent(today.isoDate)}`}
                className="border border-brand-green bg-brand-green px-3 py-1 text-[13px] font-bold text-white transition hover:bg-brand-green-deep"
              >
                আজকের সংবাদ দেখুন
              </Link>
            )}
          </div>
        </div>

        {archivedArticles.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {archivedArticles.map((article) => (
              <ArchiveCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            <div className="border border-amber-300 bg-amber-50 px-4 py-5 text-center dark:border-amber-700/60 dark:bg-amber-950/30">
              <p className="text-[17px] font-bold text-slate-800 dark:text-slate-100">
                এই তারিখে কোনো সংবাদ সংরক্ষিত নেই
              </p>
              <p className="mt-1 text-[14px] text-slate-600 dark:text-slate-300">
                ডান পাশের ক্যালেন্ডার থেকে অন্য কোনো তারিখ নির্বাচন করুন অথবা নিচের সাম্প্রতিক সংবাদগুলো পড়ুন।
              </p>
            </div>

            {recentArticles.length > 0 && (
              <div>
                <SectionHeader
                  title="সাম্প্রতিক সংবাদ"
                  href="/"
                  moreLabel="সব খবর"
                />
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentArticles.map((article) => (
                    <ArchiveCard key={article.id} article={article} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <aside className="flex flex-col gap-5">
        <ArchiveWidget initialDate={selectedDate} />
        <PrayerTimesWidget />
      </aside>
    </div>
  );
}

export default function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <Suspense fallback={<ArchiveSkeleton />}>
        <ArchiveContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
