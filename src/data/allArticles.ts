import { ECONOMY_GRID_STORIES, ECONOMY_LEAD_STORY } from "@/data/economyNews";
import {
  BANGLADESH_NEWS,
  CHITRA_BICHITRA_NEWS,
  EDUCATION_NEWS,
  ENTERTAINMENT_NEWS,
  HEALTH_NEWS,
  IT_NEWS,
  LITERATURE_NEWS,
  OPINION_ITEMS,
  POLITICS_NEWS,
  SOCIAL_MEDIA_NEWS,
} from "@/data/extraCategoriesNews";
import { CENTER_COLUMN_NEWS, LEFT_COLUMN_NEWS } from "@/data/featuredGridNews";
import {
  INTERNATIONAL_BOTTOM_STORIES,
  INTERNATIONAL_LEAD_STORY,
  INTERNATIONAL_SIDE_STORIES,
} from "@/data/internationalNews";
import {
  ISLAMIC_BOTTOM_STORIES,
  ISLAMIC_LEAD_STORY,
  ISLAMIC_TOP_STORIES,
} from "@/data/islamicLifeNews";
import { KHULNA_REGION_NEWS } from "@/data/khulnaRegionNews";
import { LATEST_NEWS, LEAD_STORY, MOST_READ_NEWS } from "@/data/leadNews";
import { LIFESTYLE_GRID_STORIES, LIFESTYLE_LEAD_STORY } from "@/data/lifestyleNews";
import {
  SPORTS_BOTTOM_STORIES,
  SPORTS_GRID_STORIES,
  SPORTS_LEAD_STORY,
} from "@/data/sportsNews";

export interface ArticleDetail {
  slug: string;
  title: string;
  category: string;
  categoryHref: string;
  district?: string;
  image: string;
  imageAlt: string;
  caption: string;
  reporter: string;
  publishedAt: string;
  paragraphs: string[];
  contentHtml?: string;
  quote?: string;
  tags: string[];
}

function buildStandardParagraphs(
  title: string,
  category: string,
  summary?: string
): string[] {
  const leadParagraph = summary
    ? summary
    : `${title}—এ বিষয়টিকে কেন্দ্র করে সংশ্লিষ্ট মহল ও সাধারণ মানুষের মধ্যে ব্যাপক আগ্রহ ও আলোচনা তৈরি হয়েছে। ${category} ডেস্কের তথ্যমতে, ঘটনার সর্বশেষ অগ্রগতি নিবিড়ভাবে পর্যবেক্ষণ করা হচ্ছে।`;

  return [
    leadParagraph,
    `সংশ্লিষ্ট সূত্রগুলো জানিয়েছে, দীর্ঘমেয়াদি পরিকল্পনা ও সমন্বিত উদ্যোগের মাধ্যমে বিষয়টি দ্রুত বাস্তবায়নের চেষ্টা চলছে। স্থানীয় পর্যায় থেকে শুরু করে নীতিনির্ধারণী মহল পর্যন্ত এ বিষয়ে ইতিবাচক মতামত তুলে ধরেছেন। বিশেষজ্ঞরা মনে করছেন, সঠিক তদারকি ও সময়োপযোগী পদক্ষেপ নেওয়া গেলে এর সুফল সাধারণ মানুষ দ্রুতই পাবেন।`,
    `প্রতিবেদনে আরও উল্লেখ করা হয় যে, বর্তমান পরিস্থিতিতে স্বচ্ছতা, জবাবদিহি ও জনসম্পৃক্ততা অত্যন্ত গুরুত্বপূর্ণ। খুলনাসহ দক্ষিণাঞ্চলের পাঠক ও অংশীজনরা আশা করছেন, আগামী দিনগুলোতে এ বিষয়ে আরও বিস্তারিত তথ্য ও কার্যকর নির্দেশনা সামনে আসবে।`,
    `এ প্রসঙ্গে স্থানীয় সচেতন নাগরিক ও সংশ্লিষ্ট ব্যক্তিরা জানিয়েছেন, প্রতিটি পদক্ষেপ জনগণের কল্যাণকে কেন্দ্র করে গ্রহণ করা উচিত। খুলনা মেইল নিয়মিতভাবে এ বিষয়ের সর্বশেষ আপডেট ও অনুসন্ধানী প্রতিবেদন পাঠকদের সামনে তুলে ধরবে।`,
  ];
}

const DEFAULT_IMAGES = [
  "/images/news-1.jpg",
  "/images/news-2.jpg",
  "/images/news-3.jpg",
  "/images/news-4.jpg",
  "/images/news-5.jpg",
  "/images/news-6.jpg",
  "/images/news-7.jpg",
  "/images/news-8.jpg",
  "/images/news-9.jpg",
  "/images/news-10.jpg",
];

const PUBLISH_DATE = "২০ ডিসেম্বর ২০২৬, রাত ৯:৩০";

function createAllArticles(): ArticleDetail[] {
  const items: ArticleDetail[] = [];

  // 1. Lead Story
  items.push({
    slug: LEAD_STORY.id,
    title: LEAD_STORY.title,
    category: "জাতীয়",
    categoryHref: "/#top",
    image: LEAD_STORY.image,
    imageAlt: LEAD_STORY.imageAlt,
    caption: "জাতীয় স্মৃতিসৌধে ফুল দিয়ে শহীদদের শ্রদ্ধা জানাচ্ছেন সর্বস্তরের মানুষ। ছবি: খুলনা মেইল",
    reporter: "নিজস্ব প্রতিবেদক, ঢাকা",
    publishedAt: PUBLISH_DATE,
    paragraphs: [
      "মহান বিজয় দিবসে সাভারের জাতীয় স্মৃতিসৌধে ভোর থেকেই নেমেছে সর্বস্তরের মানুষের ঢল। হাতে জাতীয় পতাকা, ফুল ও শ্রদ্ধার ডালি নিয়ে লাখো মানুষ বীর শহীদদের প্রতি গভীর শ্রদ্ধা নিবেদন করছেন।",
      "সকালে রাষ্ট্রীয় আনুষ্ঠানিকতা শেষে স্মৃতিসৌধ প্রাঙ্গণ সবার জন্য উন্মুক্ত করে দেওয়া হয়। এরপর বিভিন্ন রাজনৈতিক দল, সামাজিক-সাংস্কৃতিক সংগঠন, শিক্ষাপ্রতিষ্ঠান এবং সাধারণ পরিবারের সদস্যরা সারিবদ্ধভাবে বেদিতে পুষ্পস্তবক অর্পণ করেন।",
      "স্মৃতিসৌধে আগত তরুণ-তরুণীরা জানান, মুক্তিযুদ্ধের সঠিক ইতিহাস ও চেতনা নতুন প্রজন্মের কাছে পৌঁছে দিতেই তাঁরা প্রতিবছর এখানে আসেন। এ সময় পুরো এলাকা দেশাত্মবোধক গান ও স্লোগানে মুখরিত হয়ে ওঠে।",
      "দিবসটি শান্তিপূর্ণভাবে উদযাপন করতে স্মৃতিসৌধ ও আশপাশের এলাকায় আইনশৃঙ্খলা বাহিনীর পক্ষ থেকে নেওয়া হয়েছে পর্যাপ্ত নিরাপত্তা ব্যবস্থা। যানবাহন চলাচল স্বাভাবিক রাখতে ট্রাফিক পুলিশও নিরলস দায়িত্ব পালন করছে।",
    ],
    quote:
      "বীর শহীদদের আত্মত্যাগের বিনিময়ে অর্জিত স্বাধীনতা রক্ষা ও সমৃদ্ধ বাংলাদেশ গড়াই আজকের দিনের মূল অঙ্গীকার।",
    tags: ["জাতীয়", "বিজয় দিবস", "জাতীয় স্মৃতিসৌধ", "বাংলাদেশ"],
  });

  // 2. Featured Grid News (9 items)
  [...LEFT_COLUMN_NEWS, ...CENTER_COLUMN_NEWS].forEach((item, index) => {
    const isKhulna = item.title.includes("খুলনা") || item.title.includes("মোংলা") || item.title.includes("সুন্দরবন");
    items.push({
      slug: item.id,
      title: item.title,
      category: isKhulna ? "খুলনাঞ্চল" : "জাতীয়",
      categoryHref: isKhulna ? "/#khulna" : "/#top",
      district: isKhulna ? "খুলনা" : undefined,
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.imageAlt}। ছবি: খুলনা মেইল`,
      reporter: isKhulna ? "নিজস্ব প্রতিবেদক, খুলনা" : "স্টাফ রিপোর্টার",
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, isKhulna ? "খুলনাঞ্চল" : "জাতীয়"),
      quote:
        index % 2 === 0
          ? "সমন্বিত উদ্যোগ ও আধুনিক পরিকল্পনা বাস্তবায়ন হলে এই খাতে দৃশ্যমান ইতিবাচক পরিবর্তন আসবে।"
          : undefined,
      tags: isKhulna
        ? ["খুলনা", "উন্নয়ন", "খুলনাঞ্চল"]
        : ["জাতীয়", "বাংলাদেশ", "সর্বশেষ"],
    });
  });

  // 3. Khulna Region News (10 items)
  KHULNA_REGION_NEWS.forEach((item) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "খুলনাঞ্চল",
      categoryHref: "/#khulna",
      district: item.district,
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.imageAlt}। ছবি: খুলনা মেইল`,
      reporter: `${item.district} প্রতিনিধি`,
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "খুলনাঞ্চল", item.summary),
      quote:
        `${item.district} অঞ্চলের মানুষ দীর্ঘদিন ধরে এ উদ্যোগের সুফল প্রত্যাশা করছিলেন; কাজ শেষ হলে স্থানীয় অর্থনীতি আরও শক্তিশালী হবে।`,
      tags: [item.district, "খুলনাঞ্চল", "খুলনা বিভাগ"],
    });
  });

  // 4. Economy News (5 items)
  [ECONOMY_LEAD_STORY, ...ECONOMY_GRID_STORIES].forEach((item) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "অর্থনীতি",
      categoryHref: "/#economy",
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.imageAlt}। ছবি: খুলনা মেইল`,
      reporter: "অর্থনীতি ডেস্ক",
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "অর্থনীতি", item.summary),
      quote:
        "বাজারে প্রতিযোগিতা ও স্বচ্ছতা বাড়লে ভোক্তা এবং ক্ষুদ্র উদ্যোক্তা—উভয় পক্ষই উপকৃত হবে।",
      tags: ["অর্থনীতি", "বাণিজ্য", "বাজার"],
    });
  });

  // 5. International News (7 items)
  [
    INTERNATIONAL_LEAD_STORY,
    ...INTERNATIONAL_SIDE_STORIES,
    ...INTERNATIONAL_BOTTOM_STORIES,
  ].forEach((item) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "আন্তর্জাতিক",
      categoryHref: "/#international",
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.imageAlt}। ছবি: সংগৃহীত`,
      reporter: "আন্তর্জাতিক ডেস্ক",
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "আন্তর্জাতিক", item.summary),
      tags: ["আন্তর্জাতিক", "বিশ্ব সংবাদ", "বিশ্লেষণ"],
    });
  });

  // 6. Sports News (10 items)
  [SPORTS_LEAD_STORY, ...SPORTS_GRID_STORIES, ...SPORTS_BOTTOM_STORIES].forEach(
    (item) => {
      items.push({
        slug: item.id,
        title: item.title,
        category: "স্পোর্টস",
        categoryHref: "/#sports",
        image: item.image,
        imageAlt: item.imageAlt,
        caption: `${item.imageAlt}। ছবি: খুলনা মেইল`,
        reporter: "ক্রীড়া ডেস্ক",
        publishedAt: PUBLISH_DATE,
        paragraphs: buildStandardParagraphs(item.title, "স্পোর্টস"),
        quote:
          "দলের সবাই দারুণ ছন্দে আছে; দর্শকদের সমর্থন নিয়ে আমরা মাঠে সেরাটাই দেওয়ার চেষ্টা করছি।",
        tags: ["স্পোর্টস", "ক্রিকেট", "ফুটবল"],
      });
    }
  );

  // 7. Lifestyle News (7 items)
  [LIFESTYLE_LEAD_STORY, ...LIFESTYLE_GRID_STORIES].forEach((item) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "জীবনযাপন",
      categoryHref: "/#lifestyle",
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.imageAlt}। ছবি: সংগৃহীত`,
      reporter: "লাইফস্টাইল ডেস্ক",
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "জীবনযাপন"),
      tags: ["জীবনযাপন", "স্বাস্থ্য", "টিপস"],
    });
  });

  // 8. Islamic Life News (5 items)
  [ISLAMIC_LEAD_STORY, ...ISLAMIC_TOP_STORIES, ...ISLAMIC_BOTTOM_STORIES].forEach(
    (item) => {
      items.push({
        slug: item.id,
        title: item.title,
        category: "ইসলামী জীবন",
        categoryHref: "/#islam",
        image: item.image,
        imageAlt: item.imageAlt,
        caption: `${item.imageAlt}। ছবি: সংগৃহীত`,
        reporter: "ইসলামী জীবন ডেস্ক",
        publishedAt: PUBLISH_DATE,
        paragraphs: buildStandardParagraphs(item.title, "ইসলামী জীবন", item.summary),
        quote:
          "অন্তরের পরিশুদ্ধতা ও নিয়মিত নেক আমলই মানুষকে দুনিয়া ও আখিরাতে প্রকৃত শান্তি ও সাফল্য এনে দেয়।",
        tags: ["ইসলামী জীবন", "ইসলাম", "আত্মশুদ্ধি"],
      });
    }
  );

  // 9. Latest & Most Read list items (ensure every sidebar link resolves cleanly)
  LATEST_NEWS.forEach((item) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "সর্বশেষ",
      categoryHref: "/#top",
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.title}। ফাইল ছবি: খুলনা মেইল`,
      reporter: "নিউজ ডেস্ক, খুলনা মেইল",
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "সর্বশেষ"),
      tags: ["সর্বশেষ", "বাংলাদেশ", "খুলনা"],
    });
  });

  MOST_READ_NEWS.forEach((item) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "সর্বাধিক পঠিত",
      categoryHref: "/#top",
      image: item.image,
      imageAlt: item.imageAlt,
      caption: `${item.title}। ফাইল ছবি: খুলনা মেইল`,
      reporter: "নিউজ ডেস্ক, খুলনা মেইল",
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "সর্বাধিক পঠিত"),
      tags: ["সর্বাধিক পঠিত", "বিশেষ প্রতিবেদন"],
    });
  });

  // 10. Extra Navbar Categories
  const categoryGroups = [
    { list: BANGLADESH_NEWS, label: "বাংলাদেশ", href: "/#bangladesh", reporter: "নিজস্ব প্রতিবেদক, ঢাকা" },
    { list: POLITICS_NEWS, label: "রাজনীতি", href: "/#politics", reporter: "রাজনৈতিক ডেস্ক" },
    { list: ENTERTAINMENT_NEWS, label: "বিনোদন", href: "/#entertainment", reporter: "বিনোদন ডেস্ক" },
    { list: EDUCATION_NEWS, label: "শিক্ষা", href: "/#education", reporter: "শিক্ষা ডেস্ক" },
    { list: HEALTH_NEWS, label: "স্বাস্থ্য", href: "/#health", reporter: "স্বাস্থ্য ডেস্ক" },
    { list: IT_NEWS, label: "আইটি", href: "/#it", reporter: "প্রযুক্তি ডেস্ক" },
    { list: LITERATURE_NEWS, label: "সাহিত্য", href: "/#literature", reporter: "সাহিত্য ডেস্ক" },
    { list: CHITRA_BICHITRA_NEWS, label: "চিত্র বিচিত্র", href: "/#chitra-bichitra", reporter: "ফিচার ডেস্ক" },
    { list: SOCIAL_MEDIA_NEWS, label: "সোশ্যাল মিডিয়া", href: "/#social-media", reporter: "ডিজিটাল ডেস্ক" },
  ];

  categoryGroups.forEach((group) => {
    group.list.forEach((item) => {
      items.push({
        slug: item.id,
        title: item.title,
        category: group.label,
        categoryHref: group.href,
        image: item.image,
        imageAlt: item.imageAlt,
        caption: `${item.imageAlt}। ছবি: সংগৃহীত`,
        reporter: group.reporter,
        publishedAt: PUBLISH_DATE,
        paragraphs: buildStandardParagraphs(item.title, group.label),
        tags: [group.label, "খুলনা মেইল", "সর্বশেষ"],
      });
    });
  });

  // 11. Opinion Columns
  OPINION_ITEMS.forEach((item, index) => {
    items.push({
      slug: item.id,
      title: item.title,
      category: "মতামত",
      categoryHref: "/#opinion",
      image: DEFAULT_IMAGES[(index + 1) % DEFAULT_IMAGES.length],
      imageAlt: item.title,
      caption: `${item.title}। ফাইল ছবি: খুলনা মেইল`,
      reporter: `${item.author} (${item.role})`,
      publishedAt: PUBLISH_DATE,
      paragraphs: buildStandardParagraphs(item.title, "মতামত"),
      quote: "জনস্বার্থ ও দীর্ঘমেয়াদি পরিকল্পনা সামনে রেখেই প্রতিটি নীতিগত সিদ্ধান্ত নেওয়া উচিত।",
      tags: ["মতামত", "কলাম", "বিশ্লেষণ"],
    });
  });

  return items;
}

const ALL_ARTICLES = createAllArticles();
const ARTICLE_MAP = new Map<string, ArticleDetail>(
  ALL_ARTICLES.map((article) => [article.slug, article])
);

export function getAllArticleSlugs(): string[] {
  return ALL_ARTICLES.map((article) => article.slug);
}

export function getAllStaticArticles(): ArticleDetail[] {
  return ALL_ARTICLES;
}

export function getArticleBySlug(slug: string): ArticleDetail | undefined {
  return ARTICLE_MAP.get(slug);
}

export function getRelatedArticles(
  article: ArticleDetail,
  count = 4
): ArticleDetail[] {
  const sameCategory = ALL_ARTICLES.filter(
    (item) =>
      item.slug !== article.slug && item.category === article.category
  );
  const others = ALL_ARTICLES.filter(
    (item) =>
      item.slug !== article.slug && item.category !== article.category
  );
  return [...sameCategory, ...others].slice(0, count);
}
