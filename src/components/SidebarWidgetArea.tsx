import AdBannerSlot from "@/components/AdBannerSlot";
import type { LiveAdsBySlot } from "@/lib/liveAds";

export default function SidebarWidgetArea({
  liveAds = {},
}: {
  liveAds?: LiveAdsBySlot;
} = {}) {
  return (
    <div className="flex h-full flex-col gap-5">
      {/* Ad Slot 1 */}
      <AdBannerSlot
        ads={liveAds["home-sidebar-1"]}
        label="বিজ্ঞাপন"
        hint="৩০০ × ২৫০ ব্যানার স্পেস"
        className="min-h-[250px]"
      />

      {/* Ad Slot 2 */}
      <AdBannerSlot
        ads={liveAds["home-sidebar-2"]}
        label="বিজ্ঞাপন / উইজেট"
        hint="৩০০ × ২৫০ ব্যানার বা উইজেট স্পেস"
        className="min-h-[250px]"
      />

      {/* Flexible Widget Slot */}
      <AdBannerSlot
        ads={liveAds["home-sidebar-3"]}
        label="উইজেট স্পেস"
        hint="পোল, ফেসবুক পেজ বা কাস্টম উইজেট"
        className="min-h-[150px] flex-1"
      />
    </div>
  );
}
