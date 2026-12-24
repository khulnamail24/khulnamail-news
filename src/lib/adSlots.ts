export type AdSlotKey =
  | "home-top-banner"
  | "home-sidebar-1"
  | "home-sidebar-2"
  | "home-sidebar-3"
  | "home-lifestyle-1"
  | "home-lifestyle-2"
  | "article-inline"
  | "article-sidebar";

export interface AdSlotMeta {
  key: AdSlotKey;
  label: string;
  labelEn: string;
  sizeHint: string;
  sizeHintEn: string;
  description: string;
  descriptionEn: string;
}

export const AD_SLOTS: AdSlotMeta[] = [
  {
    key: "home-top-banner",
    label: "হোমপেজ টপ ব্যানার",
    labelEn: "Homepage Top Banner",
    sizeHint: "৯৭০ × ৯০",
    sizeHintEn: "970 × 90",
    description: "হোমপেজে প্রধান সংবাদের উপরে ফুল-উইডথ ব্যানার (না থাকলে লুকানো থাকবে)",
    descriptionEn: "Full-width banner above the lead news on homepage (hidden when empty)",
  },
  {
    key: "home-sidebar-1",
    label: "হোমপেজ সাইডবার ১",
    labelEn: "Homepage Sidebar 1",
    sizeHint: "৩০০ × ২৫০",
    sizeHintEn: "300 × 250",
    description: "হোমপেজের নির্বাচিত সংবাদ গ্রিডের ডান পাশে ১ম বিজ্ঞাপন",
    descriptionEn: "First ad slot on the right sidebar of the homepage featured grid",
  },
  {
    key: "home-sidebar-2",
    label: "হোমপেজ সাইডবার ২",
    labelEn: "Homepage Sidebar 2",
    sizeHint: "৩০০ × ২৫০",
    sizeHintEn: "300 × 250",
    description: "হোমপেজের নির্বাচিত সংবাদ গ্রিডের ডান পাশে ২য় বিজ্ঞাপন",
    descriptionEn: "Second ad slot on the right sidebar of the homepage featured grid",
  },
  {
    key: "home-sidebar-3",
    label: "হোমপেজ সাইডবার ৩ / উইজেট",
    labelEn: "Homepage Sidebar 3 / Widget",
    sizeHint: "৩০০ × ১৫০+",
    sizeHintEn: "300 × 150+",
    description: "হোমপেজের ডান সাইডবারের নিচের নমনীয় বিজ্ঞাপন বা উইজেট স্পেস",
    descriptionEn: "Flexible bottom ad or widget space on the homepage right sidebar",
  },
  {
    key: "home-lifestyle-1",
    label: "লাইফ স্টাইল সাইডবার ১",
    labelEn: "Lifestyle Sidebar 1",
    sizeHint: "৩০০ × ২৫০",
    sizeHintEn: "300 × 250",
    description: "হোমপেজের লাইফ স্টাইল সেকশনের ডান পাশে ১ম বিজ্ঞাপন",
    descriptionEn: "First ad slot on the right side of the Lifestyle section",
  },
  {
    key: "home-lifestyle-2",
    label: "লাইফ স্টাইল সাইডবার ২",
    labelEn: "Lifestyle Sidebar 2",
    sizeHint: "৩০০ × ২৫০",
    sizeHintEn: "300 × 250",
    description: "হোমপেজের লাইফ স্টাইল সেকশনের ডান পাশে ২য় বিজ্ঞাপন",
    descriptionEn: "Second ad slot on the right side of the Lifestyle section",
  },
  {
    key: "article-inline",
    label: "সংবাদের ভেতরে ব্যানার",
    labelEn: "Article Inline Banner",
    sizeHint: "৭২৮ × ৯০",
    sizeHintEn: "728 × 90",
    description: "প্রতিটি সংবাদের বিস্তারিত পেজে মূল লেখার ভেতরে ব্যানার",
    descriptionEn: "Banner displayed inside the article body on news detail pages",
  },
  {
    key: "article-sidebar",
    label: "সংবাদ পেজ সাইডবার",
    labelEn: "Article Page Sidebar",
    sizeHint: "৩০০ × ২৫০",
    sizeHintEn: "300 × 250",
    description: "সংবাদ পড়ার পেজের ডান পাশে সর্বশেষ সংবাদের নিচে ব্যানার",
    descriptionEn: "Banner below latest news on the right sidebar of article pages",
  },
];

export const AD_SLOT_KEYS: AdSlotKey[] = AD_SLOTS.map((s) => s.key);

export function getAdSlotMeta(key: string): AdSlotMeta | undefined {
  return AD_SLOTS.find((s) => s.key === key);
}

export function isValidAdSlot(key: string): key is AdSlotKey {
  return AD_SLOT_KEYS.includes(key as AdSlotKey);
}
