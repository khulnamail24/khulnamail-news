import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdBannerSlot from "@/components/AdBannerSlot";
import ArticleReader from "@/components/ArticleReader";
import SectionHeader from "@/components/SectionHeader";
import SidebarNewsTabs from "@/components/SidebarNewsTabs";
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getRelatedArticles,
} from "@/data/allArticles";
import { getLiveOrStaticArticle } from "@/lib/getArticle";
import { getLiveActiveAds } from "@/lib/liveAds";

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const staticArticle = getArticleBySlug(slug);
  const article = staticArticle ?? (await getLiveOrStaticArticle(slug));

  if (!article) {
    return {
      title: "সংবাদ পাওয়া যায়নি | খুলনা মেইল",
    };
  }

  return {
    title: `${article.title} | খুলনা মেইল`,
    description: article.paragraphs[0],
    openGraph: {
      title: article.title,
      description: article.paragraphs[0],
      images: [article.image],
    },
  };
}

function ArticleSkeleton() {
  return (
    <div className="min-w-0 animate-pulse" aria-busy="true">
      <div className="mb-3 h-4 w-40 bg-slate-200 dark:bg-slate-800" />
      <div className="mb-3 h-6 w-24 bg-slate-200 dark:bg-slate-800" />
      <div className="h-9 w-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-9 w-4/5 bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 h-14 w-full border-y border-slate-200 dark:border-slate-800" />
      <div className="mt-5 aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-6 space-y-3">
        <div className="h-5 w-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-11/12 bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-5/6 bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

async function ArticleMainContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, liveAds] = await Promise.all([
    getLiveOrStaticArticle(slug),
    getLiveActiveAds(),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <article className="min-w-0">
      {/* Breadcrumb */}
      <nav
        aria-label="ব্রেডক্রাম্ব"
        className="mb-3 flex flex-wrap items-center gap-1.5 text-[14px] font-medium text-slate-500 dark:text-slate-400 print:hidden"
      >
        <Link
          href="/"
          className="transition hover:text-brand-green dark:hover:text-emerald-400"
        >
          হোম
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={article.categoryHref}
          className="text-brand-green transition hover:text-brand-red dark:text-emerald-400"
        >
          {article.category}
        </Link>
        {article.district && (
          <>
            <span aria-hidden="true">/</span>
            <span className="text-slate-700 dark:text-slate-200">
              {article.district}
            </span>
          </>
        )}
      </nav>

      {/* Category & District Badges */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Link
          href={article.categoryHref}
          className="bg-brand-green px-2.5 py-0.5 text-[13px] font-bold text-white transition hover:bg-brand-green-deep"
        >
          {article.category}
        </Link>
        {article.district && (
          <span className="bg-brand-red px-2.5 py-0.5 text-[13px] font-bold text-white">
            {article.district}
          </span>
        )}
      </div>

      {/* Secondary Title & Headline */}
      {article.secondaryTitle && (
        <p className="mb-1.5 text-[16px] font-bold leading-[1.4] text-brand-red sm:text-[18px]">
          {article.secondaryTitle}
        </p>
      )}
      <h1 className="text-[26px] font-bold leading-[1.32] text-[#141715] dark:text-white sm:text-[32px] xl:text-[36px]">
        {article.title}
      </h1>

      {/* Interactive Reader (Byline, Font Zoom, Share, Hero Photo, Body Copy) */}
      <ArticleReader article={article} inlineAds={liveAds["article-inline"]} />

      {/* Topic Tags */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5 dark:border-slate-800 print:hidden">
        <span className="mr-1 text-[14.5px] font-bold text-slate-700 dark:text-slate-200">
          বিষয়:
        </span>
        {article.tags.map((tag) => (
          <span
            key={tag}
            className="border border-slate-200 bg-white px-3 py-1 text-[13.5px] font-medium text-slate-700 dark:border-slate-700 dark:bg-[#1a1f29] dark:text-slate-200"
          >
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}

async function RelatedNewsBlock({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getLiveOrStaticArticle(slug);

  if (!article) {
    return null;
  }

  const relatedArticles = getRelatedArticles(article, 4);

  return (
    <section aria-label="আরও পড়ুন" className="mt-12 print:hidden">
      <SectionHeader
        title="আরও পড়ুন"
        href={article.categoryHref}
        moreLabel="সব খবর"
      />

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {relatedArticles.map((item) => (
          <article key={item.slug} className="group flex flex-col">
            <Link href={`/news/${item.slug}`} className="block">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-2.5 text-[16px] font-bold leading-[1.4] text-[#141715] transition-colors group-hover:text-brand-green dark:text-slate-100 dark:group-hover:text-emerald-400 xl:text-[17px]">
                {item.title}
              </h3>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

async function ArticleSidebarAd() {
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

export default function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* 2-Column Article Reading Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left Main Article Column (streams inside Suspense for instant navigation) */}
          <Suspense fallback={<ArticleSkeleton />}>
            <ArticleMainContent params={params} />
          </Suspense>

          {/* Right Sidebar (shared App Shell — renders immediately) */}
          <div className="flex flex-col gap-6 print:hidden">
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
              <ArticleSidebarAd />
            </Suspense>
          </div>
        </div>

        {/* Related News Section */}
        <Suspense fallback={null}>
          <RelatedNewsBlock params={params} />
        </Suspense>
      </div>
    </main>
  );
}
