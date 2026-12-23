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
  sizeHint: string;
  description: string;
}

export const AD_SLOTS: AdSlotMeta[] = [
  {
    key: "home-top-banner",
    label: "হোমপেজ টপ ব্যানার",
    sizeHint: "৯৭০ × ৯০",
    description: "হোমপেজে প্রধান সংবাদের উপরে ফুল-উইডথ ব্যানার (না থাকলে লুকানো থাকবে)",
  },
  {
    key: "home-sidebar-1",
    label: "হোমপেজ সাইডবার ১",
    sizeHint: "৩০০ × ২৫০",
    description: "হোমপেজের নির্বাচিত সংবাদ গ্রিডের ডান পাশে ১ম বিজ্ঞাপন",
  },
  {
    key: "home-sidebar-2",
    label: "হোমপেজ সাইডবার ২",
    sizeHint: "৩০০ × ২৫০",
    description: "হোমপেজের নির্বাচিত সংবাদ গ্রিডের ডান পাশে ২য় বিজ্ঞাপন",
  },
  {
    key: "home-sidebar-3",
    label: "হোমপেজ সাইডবার ৩ / উইজেট",
    sizeHint: "৩০০ × ১৫০+",
    description: "হোমপেজের ডান সাইডবারের নিচের নমনীয় বিজ্ঞাপন বা উইজেট স্পেস",
  },
  {
    key: "home-lifestyle-1",
    label: "লাইফ স্টাইল সাইডবার ১",
    sizeHint: "৩০০ × ২৫০",
    description: "হোমপেজের লাইফ স্টাইল সেকশনের ডান পাশে ১ম বিজ্ঞাপন",
  },
  {
    key: "home-lifestyle-2",
    label: "লাইফ স্টাইল সাইডবার ২",
    sizeHint: "৩০০ × ২৫০",
    description: "হোমপেজের লাইফ স্টাইল সেকশনের ডান পাশে ২য় বিজ্ঞাপন",
  },
  {
    key: "article-inline",
    label: "সংবাদের ভেতরে ব্যানার",
    sizeHint: "৭২৮ × ৯০",
    description: "প্রতিটি সংবাদের বিস্তারিত পেজে মূল লেখার ভেতরে ব্যানার",
  },
  {
    key: "article-sidebar",
    label: "সংবাদ পেজ সাইডবার",
    sizeHint: "৩০০ × ২৫০",
    description: "সংবাদ পড়ার পেজের ডান পাশে সর্বশেষ সংবাদের নিচে ব্যানার",
  },
];

export const AD_SLOT_KEYS: AdSlotKey[] = AD_SLOTS.map((s) => s.key);

export function getAdSlotMeta(key: string): AdSlotMeta | undefined {
  return AD_SLOTS.find((s) => s.key === key);
}

export function isValidAdSlot(key: string): key is AdSlotKey {
  return AD_SLOT_KEYS.includes(key as AdSlotKey);
}
