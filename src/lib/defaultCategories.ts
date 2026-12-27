export type NavPlacement = "main" | "more" | "none";

export interface DefaultCategoryItem {
  name: string;
  slug: string;
  href: string;
  navPlacement: NavPlacement;
  showInEditor: boolean;
  order: number;
  isActive: boolean;
}

export const DEFAULT_CATEGORIES_NAV: DefaultCategoryItem[] = [
  // Homepage Top 10 Category (Editor & Categories manager only, not in public navbar)
  { name: "Top News", slug: "top-news", href: "/#top", navPlacement: "none", showInEditor: true, order: 0, isActive: true },

  // Main Navbar (11 items)
  { name: "বাংলাদেশ", slug: "bangladesh", href: "/#bangladesh", navPlacement: "main", showInEditor: true, order: 1, isActive: true },
  { name: "খুলনাঞ্চল", slug: "khulna", href: "/#khulna", navPlacement: "main", showInEditor: true, order: 2, isActive: true },
  { name: "আন্তর্জাতিক", slug: "international", href: "/#international", navPlacement: "main", showInEditor: true, order: 3, isActive: true },
  { name: "মাঠে ময়দানে", slug: "sports", href: "/#sports", navPlacement: "main", showInEditor: true, order: 4, isActive: true },
  { name: "বিনোদন", slug: "entertainment", href: "/#entertainment", navPlacement: "main", showInEditor: true, order: 5, isActive: true },
  { name: "রাজনীতি", slug: "politics", href: "/#politics", navPlacement: "main", showInEditor: true, order: 6, isActive: true },
  { name: "অর্থ ও বানিজ্য", slug: "economy", href: "/#economy", navPlacement: "main", showInEditor: true, order: 7, isActive: true },
  { name: "শিক্ষা", slug: "education", href: "/#education", navPlacement: "main", showInEditor: true, order: 8, isActive: true },
  { name: "মতামত", slug: "opinion", href: "/#opinion", navPlacement: "main", showInEditor: true, order: 9, isActive: true },
  { name: "ইসলাম ও জীবন", slug: "islam", href: "/#islam", navPlacement: "main", showInEditor: true, order: 10, isActive: true },
  { name: "স্বাস্থ্য", slug: "health", href: "/#health", navPlacement: "main", showInEditor: true, order: 11, isActive: true },

  // "আরও" Dropdown Menu (7 items)
  { name: "ফটো", slug: "photo-gallery", href: "/#photo-gallery", navPlacement: "more", showInEditor: false, order: 12, isActive: true },
  { name: "ভিডিও", slug: "video", href: "/#video", navPlacement: "more", showInEditor: false, order: 13, isActive: true },
  { name: "আইটি", slug: "it", href: "/#it", navPlacement: "more", showInEditor: true, order: 14, isActive: true },
  { name: "লাইফ স্টাইল", slug: "lifestyle", href: "/#lifestyle", navPlacement: "more", showInEditor: true, order: 15, isActive: true },
  { name: "সাহিত্য", slug: "literature", href: "/#literature", navPlacement: "more", showInEditor: true, order: 16, isActive: true },
  { name: "চিত্র বিচিত্র", slug: "chitra-bichitra", href: "/#chitra-bichitra", navPlacement: "more", showInEditor: true, order: 17, isActive: true },
  { name: "সোশ্যাল মিডিয়া", slug: "social-media", href: "/#social-media", navPlacement: "more", showInEditor: true, order: 18, isActive: true },
];
