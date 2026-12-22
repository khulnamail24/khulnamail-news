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
  image: string;
  imageAlt: string;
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
    image: "/images/lead-news.jpg",
    imageAlt: "জাতীয় স্মৃতিসৌধে জনতার শ্রদ্ধা",
    href: "/news/latest-1",
  },
  {
    id: "latest-2",
    title: "স্বাধীনতার ৫৫ বছরে বাংলাদেশের অর্থনৈতিক অর্জন: সাফল্যের পাশাপাশি বড় চ্যালেঞ্জ কী?",
    image: "/images/econ-1.jpg",
    imageAlt: "বাংলাদেশের অর্থনৈতিক অগ্রগতি ও আলোচনা সভা",
    href: "/news/latest-2",
  },
  {
    id: "latest-3",
    title: "একটি কিনলেই আরেকটি ফ্রি! ‘বাই ওয়ান গেট ওয়ান’ অফারের আসল রহস্য কী?",
    image: "/images/econ-4.jpg",
    imageAlt: "বাংলাদেশি টাকা ও কেনাকাটার প্রতীকী ছবি",
    href: "/news/latest-3",
  },
  {
    id: "latest-4",
    title: "বিজয়ের দ্বারপ্রান্তে মুক্তিবাহিনী, ঢাকায় কোণঠাসা পাকিস্তানি সেনারা চাইল যুদ্ধবিরতি",
    image: "/images/news-2.jpg",
    imageAlt: "জাতীয় সংসদ ভবন ও বাংলাদেশ",
    href: "/news/latest-4",
  },
  {
    id: "latest-5",
    title: "বিদেশে চিকিৎসাধীন থেকেও ফ্যাসিস্টদের মামলা থেকে রেহাই পাননি সোহরাব উদ্দিন: শওকত হোসেন সরকার",
    image: "/images/pol-1.jpg",
    imageAlt: "সংবাদ সম্মেলনে রাজনৈতিক বক্তব্য",
    href: "/news/latest-5",
  },
  {
    id: "latest-6",
    title: "খুলনায় আধুনিক গণপরিবহন ব্যবস্থা ও সড়ক উন্নয়নে নতুন প্রকল্প অনুমোদন",
    image: "/images/news-1.jpg",
    imageAlt: "খুলনার রূপসা সেতু ও আধুনিক সড়ক",
    href: "/news/latest-6",
  },
  {
    id: "latest-7",
    title: "সুন্দরবনের পর্যটন মৌসুমে দেশি-বিদেশি দর্শনার্থীর উপচে পড়া ভিড়",
    image: "/images/news-4.jpg",
    imageAlt: "সুন্দরবনের নদীতে পর্যটকবাহী নৌকা",
    href: "/news/latest-7",
  },
  {
    id: "latest-8",
    title: "মোংলা বন্দরে রেকর্ড পণ্য খালাস, রাজস্ব আয়ে উল্লেখযোগ্য প্রবৃদ্ধি",
    image: "/images/news-3.jpg",
    imageAlt: "মোংলা বন্দরে কন্টেইনার টার্মিনাল",
    href: "/news/latest-8",
  },
  {
    id: "latest-9",
    title: "শীতকালীন সবজির সরবরাহ বাড়ায় খুলনার বাজারগুলোতে দাম কিছুটা কমেছে",
    image: "/images/news-8.jpg",
    imageAlt: "খুলনার বাজারে তাজা শীতকালীন সবজি",
    href: "/news/latest-9",
  },
  {
    id: "latest-10",
    title: "নতুন শিক্ষাক্রমে দক্ষতাভিত্তিক মূল্যায়নে জোর দেওয়ার নির্দেশনা",
    image: "/images/edu-1.jpg",
    imageAlt: "আধুনিক শ্রেণিকক্ষ ও পাঠদান",
    href: "/news/latest-10",
  },
];

export const MOST_READ_NEWS: NewsListItem[] = [
  {
    id: "popular-1",
    title: "খুলনা-ঢাকা নতুন ট্রেন চালু হলে কত সময় বাঁচবে, ভাড়া কত নির্ধারণ হচ্ছে?",
    image: "/images/news-10.jpg",
    imageAlt: "নদীর সেতুর ওপর দিয়ে চলাচলরত যাত্রীবাহী ট্রেন",
    href: "/news/popular-1",
  },
  {
    id: "popular-2",
    title: "স্বাধীনতার ৫৫ বছরে বাংলাদেশের অর্থনৈতিক অর্জন: সাফল্যের পাশাপাশি বড় চ্যালেঞ্জ কী?",
    image: "/images/econ-2.jpg",
    imageAlt: "অর্থনীতি ও ব্যাংকিং খাতের প্রতীকী ছবি",
    href: "/news/popular-2",
  },
  {
    id: "popular-3",
    title: "শীতের সকালে খেজুরের রস ও পিঠার উৎসবে মেতেছে দক্ষিণাঞ্চলের গ্রামগঞ্জ",
    image: "/images/life-6.jpg",
    imageAlt: "শীতের ঐতিহ্যবাহী খাবার ও উৎসব",
    href: "/news/popular-3",
  },
  {
    id: "popular-4",
    title: "একটি কিনলেই আরেকটি ফ্রি! ‘বাই ওয়ান গেট ওয়ান’ অফারের আসল রহস্য কী?",
    image: "/images/econ-5.jpg",
    imageAlt: "বাজার ও কেনাকাটার দৃশ্য",
    href: "/news/popular-4",
  },
  {
    id: "popular-5",
    title: "ক্রিকেট বিশ্বকাপ প্রস্তুতি: টাইগারদের নতুন বোলিং কম্বিনেশনে চমক",
    image: "/images/sports-1.jpg",
    imageAlt: "আন্তর্জাতিক ক্রিকেট ম্যাচে বোলিংয়ের মুহূর্ত",
    href: "/news/popular-5",
  },
  {
    id: "popular-6",
    title: "স্মার্টফোনের ব্যাটারি দীর্ঘদিন ভালো রাখার ৫টি কার্যকর উপায়",
    image: "/images/intl-1.jpg",
    imageAlt: "স্মার্টফোন ব্যবহারের দৃশ্য",
    href: "/news/popular-6",
  },
  {
    id: "popular-7",
    title: "খুলনা বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষার সম্ভাব্য তারিখ ও নির্দেশিকা প্রকাশ",
    image: "/images/news-11.jpg",
    imageAlt: "বিশ্ববিদ্যালয়ের লাইব্রেরিতে অধ্যয়নরত শিক্ষার্থীরা",
    href: "/news/popular-7",
  },
  {
    id: "popular-8",
    title: "চিংড়ি রপ্তানিতে নতুন সম্ভাবনা, ইউরোপের বাজারে বাড়ছে চাহিদা",
    image: "/images/news-3.jpg",
    imageAlt: "মোংলা বন্দরে রপ্তানিযোগ্য পণ্যবাহী কন্টেইনার",
    href: "/news/popular-8",
  },
  {
    id: "popular-9",
    title: "রূপসা নদীর তীরে বিনোদন পার্ক ও ওয়াকওয়ে নির্মাণের অগ্রগতি",
    image: "/images/news-12.jpg",
    imageAlt: "খুলনার রূপসা নদী ও নৌকা",
    href: "/news/popular-9",
  },
  {
    id: "popular-10",
    title: "শীতে সর্দি-কাশি ও ত্বকের যত্নে চিকিৎসকদের জরুরি পরামর্শ",
    image: "/images/health-1.jpg",
    imageAlt: "আধুনিক হাসপাতাল ও চিকিৎসাসেবা",
    href: "/news/popular-10",
  },
];
