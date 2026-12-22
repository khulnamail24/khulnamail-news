import { Suspense } from "react";
import BangladeshSection from "@/components/BangladeshSection";
import CategoryTrioSection from "@/components/CategoryTrioSection";
import EconomySection from "@/components/EconomySection";
import EntertainmentSection from "@/components/EntertainmentSection";
import InternationalSection from "@/components/InternationalSection";
import IslamicLifeSection from "@/components/IslamicLifeSection";
import KhulnaRegionSection from "@/components/KhulnaRegionSection";
import LeadSection from "@/components/LeadSection";
import LifestyleSection from "@/components/LifestyleSection";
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
  getLivePublishedArticles,
  type LiveArticleSummary,
} from "@/lib/liveArticles";

function mergeCategory(
  liveArticles: LiveArticleSummary[],
  category: string,
  staticItems: CategoryNewsItem[]
): CategoryNewsItem[] {
  const matched = liveArticles
    .filter((item) => item.category === category)
    .map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      imageAlt: item.imageAlt,
      href: item.href,
    }));
  return [...matched, ...staticItems];
}

function HomeSections({ liveArticles }: { liveArticles: LiveArticleSummary[] }) {
  const leadOverride = liveArticles.find((item) => item.section === "lead");
  const liveFeatured = liveArticles.filter(
    (item) => item.section === "featured"
  );
  const byCategory = (category: string) =>
    liveArticles.filter((item) => item.category === category);

  return (
    <main className="flex-1">
      <LeadSection leadOverride={leadOverride} liveLatest={liveArticles} />
      <NewsGridSection liveFeatured={liveFeatured} />
      <BangladeshSection liveItems={byCategory("বাংলাদেশ")} />
      <KhulnaRegionSection liveItems={byCategory("খুলনাঞ্চল")} />
      <PoliticsOpinionSection
        livePolitics={byCategory("রাজনীতি")}
        liveOpinion={byCategory("মতামত")}
      />
      <EconomySection liveItems={byCategory("অর্থ ও বানিজ্য")} />
      <InternationalSection liveItems={byCategory("আন্তর্জাতিক")} />
      <SportsSection liveItems={byCategory("মাঠে ময়দানে")} />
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
      <LifestyleSection liveItems={byCategory("লাইফ স্টাইল")} />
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
      <ShortsSection />
      <PhotoGallerySection />
      <VideoSection />
    </main>
  );
}

async function LiveHomeSections() {
  const liveArticles = await getLivePublishedArticles(60);
  return <HomeSections liveArticles={liveArticles} />;
}

export default function Home() {
  return (
    <Suspense fallback={<HomeSections liveArticles={[]} />}>
      <LiveHomeSections />
    </Suspense>
  );
}
