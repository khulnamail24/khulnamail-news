export interface AdminCategoryOption {
  label: string;
  href: string;
}

export const TOP_NEWS_CATEGORY = "Top News";

export function isTopNewsCategory(value?: string | null): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === "top news" || normalized === "টপ নিউজ";
}

export function normalizeCategories(
  categories?: string[] | null,
  primaryCategory?: string | null
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  if (Array.isArray(categories)) {
    for (const raw of categories) {
      if (typeof raw !== "string") continue;
      const trimmed = raw.trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      result.push(trimmed);
    }
  }

  if (typeof primaryCategory === "string" && primaryCategory.trim()) {
    const primary = primaryCategory.trim();
    if (!seen.has(primary)) {
      result.push(primary);
    }
  }

  return result;
}

export function articleHasCategory(
  article: { category?: string; categories?: string[] },
  targetCategory: string
): boolean {
  const target = targetCategory.trim();
  if (!target) return false;
  if (article.category?.trim() === target) return true;
  return (
    Array.isArray(article.categories) &&
    article.categories.some((c) => typeof c === "string" && c.trim() === target)
  );
}

export function articleHasTopNews(article: {
  category?: string;
  categories?: string[];
}): boolean {
  if (isTopNewsCategory(article.category)) return true;
  return (
    Array.isArray(article.categories) &&
    article.categories.some((c) => isTopNewsCategory(c))
  );
}

export const ADMIN_CATEGORIES: AdminCategoryOption[] = [
  { label: "Top News", href: "/#top" },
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
  { label: "আইটি", href: "/#it" },
  { label: "লাইফ স্টাইল", href: "/#lifestyle" },
  { label: "সাহিত্য", href: "/#literature" },
  { label: "চিত্র বিচিত্র", href: "/#chitra-bichitra" },
  { label: "সোশ্যাল মিডিয়া", href: "/#social-media" },
];

export const ADMIN_KHULNA_DISTRICTS: string[] = [
  "খুলনা",
  "যশোর",
  "সাতক্ষীরা",
  "বাগেরহাট",
  "কুষ্টিয়া",
  "ঝিনাইদহ",
  "চুয়াডাঙ্গা",
  "মাগুরা",
  "মেহেরপুর",
  "নড়াইল",
];

export const ADMIN_SECTIONS: Array<{
  value: string;
  label: string;
  labelEn: string;
}> = [
  { value: "general", label: "সাধারণ সংবাদ", labelEn: "General News" },
  { value: "lead", label: "প্রধান সংবাদ (Lead)", labelEn: "Lead Story" },
  { value: "featured", label: "ফিচার্ড গ্রিড", labelEn: "Featured Grid" },
  { value: "latest", label: "সর্বশেষ / ব্রেকিং", labelEn: "Latest / Breaking" },
];

export const REPORTER_PRESETS: string[] = [
  "নিজস্ব প্রতিবেদক, খুলনা",
  "নিজস্ব প্রতিবেদক, ঢাকা",
  "স্টাফ রিপোর্টার",
  "অনলাইন ডেস্ক",
  "ক্রীড়া ডেস্ক",
  "অর্থনীতি ডেস্ক",
  "আন্তর্জাতিক ডেস্ক",
];

export const QUICK_TAGS: string[] = [
  "খুলনা",
  "বাংলাদেশ",
  "ব্রেকিং নিউজ",
  "বিশেষ প্রতিবেদন",
  "উন্নয়ন",
  "খেলাধুলা",
  "অর্থনীতি",
  "আন্তর্জাতিক",
];

export function slugifyHeadline(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateShort(dateString?: string): string {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed);
  } catch {
    return parsed.toLocaleDateString();
  }
}
