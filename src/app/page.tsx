import EconomySection from "@/components/EconomySection";
import InternationalSection from "@/components/InternationalSection";
import IslamicLifeSection from "@/components/IslamicLifeSection";
import KhulnaRegionSection from "@/components/KhulnaRegionSection";
import LeadSection from "@/components/LeadSection";
import LifestyleSection from "@/components/LifestyleSection";
import NewsGridSection from "@/components/NewsGridSection";
import PhotoGallerySection from "@/components/PhotoGallerySection";
import ShortsSection from "@/components/ShortsSection";
import SportsSection from "@/components/SportsSection";
import VideoSection from "@/components/VideoSection";

export default function Home() {
  return (
    <main className="flex-1">
      <LeadSection />
      <NewsGridSection />
      <KhulnaRegionSection />
      <EconomySection />
      <InternationalSection />
      <SportsSection />
      <LifestyleSection />
      <IslamicLifeSection />
      <ShortsSection />
      <PhotoGallerySection />
      <VideoSection />
    </main>
  );
}
