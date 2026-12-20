export interface NavSubItem {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export interface SocialItem {
  id: "youtube" | "facebook" | "x" | "linkedin";
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "বাংলাদেশ", href: "/#top" },
  { label: "খুলনাঞ্চল", href: "/#khulna" },
  { label: "আন্তর্জাতিক", href: "/#international" },
  { label: "মাঠে ময়দানে", href: "/#sports" },
  { label: "বিনোদন", href: "/#lifestyle" },
  { label: "রাজনীতি", href: "/#top" },
  { label: "অর্থ ও বানিজ্য", href: "/#economy" },
  { label: "শিক্ষা", href: "/#khulna" },
  { label: "মতামত", href: "/#top" },
  { label: "ইসলাম ও জীবন", href: "/#islam" },
  { label: "স্বাস্থ্য", href: "/#lifestyle" },
  {
    label: "আরও",
    href: "/#photo-gallery",
    children: [
      { label: "ফটো", href: "/#photo-gallery" },
      { label: "ভিডিও", href: "/#video" },
      { label: "ইসলাম ও জীবন", href: "/#islam" },
      { label: "আইটি", href: "/#economy" },
      { label: "লাইফ স্টাইল", href: "/#lifestyle" },
      { label: "সাহিত্য", href: "/#islam" },
      { label: "চিত্র বিচিত্র", href: "/#shorts" },
      { label: "সোশ্যাল মিডিয়া", href: "/#shorts" },
    ],
  },
];

export const SOCIAL_LINKS: SocialItem[] = [
  { id: "youtube", label: "YouTube", href: "#youtube" },
  { id: "facebook", label: "Facebook", href: "#facebook" },
  { id: "x", label: "X", href: "#x" },
  { id: "linkedin", label: "LinkedIn", href: "#linkedin" },
];
