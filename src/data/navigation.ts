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
  { label: "বাংলাদেশ", href: "/#bangladesh" },
  { label: "খুলনাঞ্চল", href: "/#khulna" },
  { label: "আন্তর্জাতিক", href: "/#international" },
  { label: "মাঠে ময়দানে", href: "/#sports" },
  { label: "বিনোদন", href: "/#entertainment" },
  { label: "রাজনীতি", href: "/#politics" },
  { label: "অর্থ ও বানিজ্য", href: "/#economy" },
  { label: "শিক্ষা", href: "/#education" },
  { label: "মতামত", href: "/#opinion" },
  { label: "ইসলাম ও জীবন", href: "/#islam" },
  { label: "স্বাস্থ্য", href: "/#health" },
  {
    label: "আরও",
    href: "/#photo-gallery",
    children: [
      { label: "ফটো", href: "/#photo-gallery" },
      { label: "ভিডিও", href: "/#video" },
      { label: "ইসলাম ও জীবন", href: "/#islam" },
      { label: "আইটি", href: "/#it" },
      { label: "লাইফ স্টাইল", href: "/#lifestyle" },
      { label: "সাহিত্য", href: "/#literature" },
      { label: "চিত্র বিচিত্র", href: "/#chitra-bichitra" },
      { label: "সোশ্যাল মিডিয়া", href: "/#social-media" },
    ],
  },
];

export const SOCIAL_LINKS: SocialItem[] = [
  { id: "youtube", label: "YouTube", href: "#youtube" },
  { id: "facebook", label: "Facebook", href: "#facebook" },
  { id: "x", label: "X", href: "#x" },
  { id: "linkedin", label: "LinkedIn", href: "#linkedin" },
];
