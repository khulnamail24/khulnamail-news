export interface LeadStory {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  href: string;
}

export interface NewsListItem {
  id: string;
  title: string;
  href: string;
}

export const LEAD_STORY: LeadStory = {
  id: "lead-1",
  title: "বিজয় দিবসে জাতীয় স্মৃতিসৌধে জনতার ঢল, ফুল দিয়ে শহীদদের শ্রদ্ধা",
  image: "/images/lead-news.jpg",
  imageAlt: "জাতীয় স্মৃতিসৌধে ফুল দিয়ে শহীদদের শ্রদ্ধা জানাচ্ছেন সর্বস্তরের মানুষ",
  href: "/news/lead-1",
};

export const LATEST_NEWS: NewsListItem[] = [
  {
    id: "latest-1",
    title: "বিজয় দিবসে জাতীয় স্মৃতিসৌধে জনতার ঢল, ফুল দিয়ে শহীদদের শ্রদ্ধা",
    href: "/news/latest-1",
  },
  {
    id: "latest-2",
    title: "স্বাধীনতার ৫৫ বছরে বাংলাদেশের অর্থনৈতিক অর্জন: সাফল্যের পাশাপাশি বড় চ্যালেঞ্জ কী?",
    href: "/news/latest-2",
  },
  {
    id: "latest-3",
    title: "একটি কিনলেই আরেকটি ফ্রি! ‘বাই ওয়ান গেট ওয়ান’ অফারের আসল রহস্য কী?",
    href: "/news/latest-3",
  },
  {
    id: "latest-4",
    title: "বিজয়ের দ্বারপ্রান্তে মুক্তিবাহিনী, ঢাকায় কোণঠাসা পাকিস্তানি সেনারা চাইল যুদ্ধবিরতি",
    href: "/news/latest-4",
  },
  {
    id: "latest-5",
    title: "বিদেশে চিকিৎসাধীন থেকেও ফ্যাসিস্টদের মামলা থেকে রেহাই পাননি সোহরাব উদ্দিন: শওকত হোসেন সরকার",
    href: "/news/latest-5",
  },
  {
    id: "latest-6",
    title: "খুলনায় আধুনিক গণপরিবহন ব্যবস্থা ও সড়ক উন্নয়নে নতুন প্রকল্প অনুমোদন",
    href: "/news/latest-6",
  },
  {
    id: "latest-7",
    title: "সুন্দরবনের পর্যটন মৌসুমে দেশি-বিদেশি দর্শনার্থীর উপচে পড়া ভিড়",
    href: "/news/latest-7",
  },
  {
    id: "latest-8",
    title: "মোংলা বন্দরে রেকর্ড পণ্য খালাস, রাজস্ব আয়ে উল্লেখযোগ্য প্রবৃদ্ধি",
    href: "/news/latest-8",
  },
  {
    id: "latest-9",
    title: "শীতকালীন সবজির সরবরাহ বাড়ায় খুলনার বাজারগুলোতে দাম কিছুটা কমেছে",
    href: "/news/latest-9",
  },
  {
    id: "latest-10",
    title: "নতুন শিক্ষাক্রমে দক্ষতাভিত্তিক মূল্যায়নে জোর দেওয়ার নির্দেশনা",
    href: "/news/latest-10",
  },
];

export const MOST_READ_NEWS: NewsListItem[] = [
  {
    id: "popular-1",
    title: "খুলনা-ঢাকা নতুন ট্রেন চালু হলে কত সময় বাঁচবে, ভাড়া কত নির্ধারণ হচ্ছে?",
    href: "/news/popular-1",
  },
  {
    id: "popular-2",
    title: "স্বাধীনতার ৫৫ বছরে বাংলাদেশের অর্থনৈতিক অর্জন: সাফল্যের পাশাপাশি বড় চ্যালেঞ্জ কী?",
    href: "/news/popular-2",
  },
  {
    id: "popular-3",
    title: "শীতের সকালে খেজুরের রস ও পিঠার উৎসবে মেতেছে দক্ষিণাঞ্চলের গ্রামগঞ্জ",
    href: "/news/popular-3",
  },
  {
    id: "popular-4",
    title: "একটি কিনলেই আরেকটি ফ্রি! ‘বাই ওয়ান গেট ওয়ান’ অফারের আসল রহস্য কী?",
    href: "/news/popular-4",
  },
  {
    id: "popular-5",
    title: "ক্রিকেট বিশ্বকাপ প্রস্তুতি: টাইগারদের নতুন বোলিং কম্বিনেশনে চমক",
    href: "/news/popular-5",
  },
  {
    id: "popular-6",
    title: "স্মার্টফোনের ব্যাটারি দীর্ঘদিন ভালো রাখার ৫টি কার্যকর উপায়",
    href: "/news/popular-6",
  },
  {
    id: "popular-7",
    title: "খুলনা বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষার সম্ভাব্য তারিখ ও নির্দেশিকা প্রকাশ",
    href: "/news/popular-7",
  },
  {
    id: "popular-8",
    title: "চিংড়ি রপ্তানিতে নতুন সম্ভাবনা, ইউরোপের বাজারে বাড়ছে চাহিদা",
    href: "/news/popular-8",
  },
  {
    id: "popular-9",
    title: "রূপসা নদীর তীরে বিনোদন পার্ক ও ওয়াকওয়ে নির্মাণের অগ্রগতি",
    href: "/news/popular-9",
  },
  {
    id: "popular-10",
    title: "শীতে সর্দি-কাশি ও ত্বকের যত্নে চিকিৎসকদের জরুরি পরামর্শ",
    href: "/news/popular-10",
  },
];
