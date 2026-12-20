export interface InternationalNewsItem {
  id: string;
  title: string;
  summary?: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const INTERNATIONAL_LEAD_STORY: InternationalNewsItem = {
  id: "intl-lead",
  title: "ডিভাইস আসক্তিতে কমছে কিশোরদের ঘুম, বাড়ছে ওষুধ নির্ভরতা",
  summary:
    "সাম্প্রতিক এক গবেষণায় দেখা গেছে, রাতে দীর্ঘ সময় স্মার্টফোন ও ডিজিটাল ডিভাইস ব্যবহারের কারণে কিশোর-কিশোরীদের ঘুমের সময় কমে যাওয়ার পাশাপাশি ঘুমের ওষুধ ব্যবহারের প্রবণতা বেড়েছে। বিশেষ করে উচ্চ মাধ্যমিক পর্যায়ের শিক্ষার্থীদের মধ্যে এ সমস্যা বেশি।",
  image: "/images/intl-1.jpg",
  imageAlt: "রাতে স্মার্টফোন ব্যবহারের ফলে ঘুমের সমস্যার প্রতীকী ছবি",
  href: "/news/intl-lead",
};

export const INTERNATIONAL_SIDE_STORIES: InternationalNewsItem[] = [
  {
    id: "intl-s1",
    title: "যুদ্ধ ও জ্বালানি সংকটের মধ্যে ইরানে নতুন তেলমন্ত্রী",
    image: "/images/intl-2.jpg",
    imageAlt: "আন্তর্জাতিক সংবাদ সম্মেলনে বক্তব্য",
    href: "/news/intl-s1",
  },
  {
    id: "intl-s2",
    title: "উপসাগরে ‘খুবই নাজুক অবস্থায় মার্কিন যুদ্ধজাহাজ’, ইরানের কড়া বার্তা",
    image: "/images/intl-3.jpg",
    imageAlt: "সমুদ্রে অবস্থানরত যুদ্ধজাহাজ বহর",
    href: "/news/intl-s2",
  },
  {
    id: "intl-s3",
    title: "সৌদি আরবের জেদ্দায় নিরাপত্তা পরিস্থিতি নিয়ে জরুরি সতর্কতা",
    image: "/images/intl-4.jpg",
    imageAlt: "সৌদি আরবের জেদ্দা শহরের দৃশ্য",
    href: "/news/intl-s3",
  },
];

export const INTERNATIONAL_BOTTOM_STORIES: InternationalNewsItem[] = [
  {
    id: "intl-b1",
    title: "তিস্তায় নতুন প্রকল্পের প্রস্তাব, বাংলাদেশে যাওয়ার আগে পানি নিয়ন্ত্রণ করতে চাইছে ভারত?",
    image: "/images/intl-5.jpg",
    imageAlt: "পাহাড়ি অঞ্চল দিয়ে প্রবাহিত তিস্তা নদী",
    href: "/news/intl-b1",
  },
  {
    id: "intl-b2",
    title: "অন্তর্বর্তী মহাসচিব পাচ্ছে জাতিসংঘ, এগিয়ে কে?",
    image: "/images/intl-6.jpg",
    imageAlt: "জাতিসংঘ সাধারণ পরিষদের অধিবেশন ও সদর দপ্তর",
    href: "/news/intl-b2",
  },
  {
    id: "intl-b3",
    title: "সৌদিতে ৮ হাজারের বেশি প্রবাসী গ্রেপ্তার",
    image: "/images/intl-7.jpg",
    imageAlt: "সৌদি আরবের রাজধানী রিয়াদ ও জাতীয় পতাকা",
    href: "/news/intl-b3",
  },
];
