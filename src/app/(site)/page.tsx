import { Suspense } from "react";
import AdBannerSlot from "@/components/AdBannerSlot";
import BangladeshSection from "@/components/BangladeshSection";
import CategoryTrioSection from "@/components/CategoryTrioSection";
import EconomySection from "@/components/EconomySection";
import EntertainmentSection from "@/components/EntertainmentSection";
import InternationalSection from "@/components/InternationalSection";
import IslamicLifeSection from "@/components/IslamicLifeSection";
import KhulnaRegionSection from "@/components/KhulnaRegionSection";
import LeadSection from "@/components/LeadSection";
import LifestyleSection from "@/components/LifestyleSection";
import NewYearCelebration from "@/components/NewYearCelebration";
import NewsGridSection from "@/components/NewsGridSection";
import PhotoGallerySection from "@/components/PhotoGallerySection";
import PoliticsOpinionSection from "@/components/PoliticsOpinionSection";
import ShortsSection from "@/components/ShortsSection";
import SportsSection from "@/components/SportsSection";
import VideoSection from "@/components/VideoSection";
import {
  CHITRA_BICHITRA_NEWS,
  EDUCATION_NEWS,
  HEALTH_NEWS,
  IT_NEWS,
  LITERATURE_NEWS,
  SOCIAL_MEDIA_NEWS,
  type CategoryNewsItem,
} from "@/data/extraCategoriesNews";
import {
  articleHasCategory,
  articleHasTopNews,
} from "@/lib/adminConstants";
import { getLiveActiveAds, type LiveAdsBySlot } from "@/lib/liveAds";
import {
  dedupeByHref,
  getLivePublishedArticles,
  type LiveArticleSummary,
} from "@/lib/liveArticles";
import {
  getLiveMediaPosts,
  type LiveMediaPostsResult,
} from "@/lib/liveMediaPosts";
import { getNewYear2027Enabled } from "@/lib/siteSettings";

const EMPTY_MEDIA: LiveMediaPostsResult = {
  shorts: [],
  photos: [],
  videos: [],
};

function sortByCategoryOrder(items: LiveArticleSummary[]): LiveArticleSummary[] {
  return [...items].sort((a, b) => {
    const aHas = typeof a.categoryOrder === "number";
    const bHas = typeof b.categoryOrder === "number";
    if (aHas && bHas) return (a.categoryOrder as number) - (b.categoryOrder as number);
    if (aHas) return -1;
    if (bHas) return 1;
    return 0;
  });
}

function mergeCategory(
  liveArticles: LiveArticleSummary[],
  category: string,
  staticItems: CategoryNewsItem[]
): CategoryNewsItem[] {
  const matched = sortByCategoryOrder(
    liveArticles.filter((item) => articleHasCategory(item, category))
  ).map((item) => ({
    id: item.id,
    title: item.title,
    image: item.image,
    imageAlt: item.imageAlt,
    href: item.href,
  }));
  return dedupeByHref([...matched, ...staticItems]);
}

function HomeSections({
  liveArticles,
  liveAds,
  liveMedia,
  celebrationEnabled = false,
}: {
  liveArticles: LiveArticleSummary[];
  liveAds: LiveAdsBySlot;
  liveMedia: LiveMediaPostsResult;
  celebrationEnabled?: boolean;
}) {
  const pinnedHome = liveArticles
    .filter(
      (item) =>
        articleHasTopNews(item) ||
        typeof item.homeOrder === "number" ||
        item.section === "lead" ||
        item.section === "featured"
    )
    .sort((a, b) => {
      const aRank =
        typeof a.homeOrder === "number"
          ? a.homeOrder
          : a.section === "lead"
            ? 1
            : 2;
      const bRank =
        typeof b.homeOrder === "number"
          ? b.homeOrder
          : b.section === "lead"
            ? 1
            : 2;
      return aRank - bRank;
    });

  const leadOverride =
    pinnedHome.find(
      (item) => item.section === "lead" || item.homeOrder === 1
    ) ?? pinnedHome[0];
  const liveFeatured = pinnedHome
    .filter((item) => item.slug !== leadOverride?.slug)
    .slice(0, 9);
  const byCategory = (category: string) =>
    sortByCategoryOrder(
      liveArticles.filter((item) => articleHasCategory(item, category))
    );

  return (
    <main className="flex-1">
      {celebrationEnabled && <NewYearCelebration enabled />}
      {liveAds["home-top-banner"] && liveAds["home-top-banner"].length > 0 && (
        <div className="mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8">
          <AdBannerSlot ads={liveAds["home-top-banner"]} hideWhenEmpty />
        </div>
      )}
      <LeadSection leadOverride={leadOverride} liveLatest={liveArticles} />
      <NewsGridSection liveFeatured={liveFeatured} liveAds={liveAds} />
      <BangladeshSection liveItems={byCategory("বাংলাদেশ")} />
      <KhulnaRegionSection liveItems={byCategory("খুলনাঞ্চল")} />
      <PoliticsOpinionSection
        livePolitics={byCategory("রাজনীতি")}
        liveOpinion={byCategory("মতামত")}
      />
      <SportsSection liveItems={byCategory("মাঠে ময়দানে")} />
      <ShortsSection liveShorts={liveMedia.shorts} />
      <EconomySection liveItems={byCategory("অর্থ ও বানিজ্য")} />
      <InternationalSection liveItems={byCategory("আন্তর্জাতিক")} />
      <EntertainmentSection liveItems={byCategory("বিনোদন")} />
      <CategoryTrioSection
        columns={[
          {
            id: "education",
            title: "শিক্ষা",
            href: "/#education",
            items: mergeCategory(liveArticles, "শিক্ষা", EDUCATION_NEWS),
          },
          {
            id: "health",
            title: "স্বাস্থ্য",
            href: "/#health",
            items: mergeCategory(liveArticles, "স্বাস্থ্য", HEALTH_NEWS),
          },
          {
            id: "it",
            title: "আইটি",
            href: "/#it",
            items: mergeCategory(liveArticles, "আইটি", IT_NEWS),
          },
        ]}
      />
      <LifestyleSection liveItems={byCategory("লাইফ স্টাইল")} liveAds={liveAds} />
      <IslamicLifeSection liveItems={byCategory("ইসলাম ও জীবন")} />
      <CategoryTrioSection
        columns={[
          {
            id: "literature",
            title: "সাহিত্য",
            href: "/#literature",
            items: mergeCategory(liveArticles, "সাহিত্য", LITERATURE_NEWS),
          },
          {
            id: "chitra-bichitra",
            title: "চিত্র বিচিত্র",
            href: "/#chitra-bichitra",
            items: mergeCategory(
              liveArticles,
              "চিত্র বিচিত্র",
              CHITRA_BICHITRA_NEWS
            ),
          },
          {
            id: "social-media",
            title: "সোশ্যাল মিডিয়া",
            href: "/#social-media",
            items: mergeCategory(
              liveArticles,
              "সোশ্যাল মিডিয়া",
              SOCIAL_MEDIA_NEWS
            ),
          },
        ]}
      />
      <PhotoGallerySection liveAlbums={liveMedia.photos} />
      <VideoSection liveVideos={liveMedia.videos} />
    </main>
  );
}

async function LiveHomeSections() {
  const [liveArticles, liveAds, liveMedia, celebrationEnabled] =
    await Promise.all([
      getLivePublishedArticles(200),
      getLiveActiveAds(),
      getLiveMediaPosts(),
      getNewYear2027Enabled(),
    ]);
  return (
    <HomeSections
      liveArticles={liveArticles}
      liveAds={liveAds}
      liveMedia={liveMedia}
      celebrationEnabled={celebrationEnabled}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <HomeSections liveArticles={[]} liveAds={{}} liveMedia={EMPTY_MEDIA} />
      }
    >
      <LiveHomeSections />
    </Suspense>
  );
}
