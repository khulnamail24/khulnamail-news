export interface CategoryNewsItem {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  href: string;
}

export interface OpinionItem {
  id: string;
  title: string;
  author: string;
  role: string;
  initials: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const BANGLADESH_NEWS: CategoryNewsItem[] = [
  {
    id: "bd-1",
    title: "দেশের সব জেলায় ডিজিটাল ভূমি সেবা ও অনলাইন নিবন্ধন আরও সহজ হচ্ছে",
    image: "/images/news-2.jpg",
    imageAlt: "জাতীয় সংসদ ভবন ও প্রশাসনিক কার্যক্রম",
    href: "/news/bd-1",
  },
  {
    id: "bd-2",
    title: "মহাসড়ক ও সেতু রক্ষণাবেক্ষণে আধুনিক নজরদারি প্রযুক্তি চালু করছে সড়ক বিভাগ",
    image: "/images/news-1.jpg",
    imageAlt: "রূপসা সেতু ও আধুনিক সড়ক",
    href: "/news/bd-2",
  },
  {
    id: "bd-3",
    title: "রেলওয়ে নেটওয়ার্ক সম্প্রসারণে নতুন কোচ ও দ্রুতগতির ইঞ্জিন যুক্ত হচ্ছে",
    image: "/images/news-10.jpg",
    imageAlt: "নদীর সেতুর ওপর দিয়ে চলাচলরত ট্রেন",
    href: "/news/bd-3",
  },
  {
    id: "bd-4",
    title: "উপকূলীয় অঞ্চলে ঘূর্ণিঝড় ও দুর্যোগ মোকাবিলায় নতুন আশ্রয়কেন্দ্র নির্মাণ",
    image: "/images/news-4.jpg",
    imageAlt: "বাংলাদেশের উপকূলীয় সবুজ প্রকৃতি ও নদী",
    href: "/news/bd-4",
  },
];

export const POLITICS_NEWS: CategoryNewsItem[] = [
  {
    id: "pol-1",
    title: "গণতান্ত্রিক চর্চা ও জনগণের আস্থা ফেরাতে সংলাপের ওপর গুরুত্ব রাজনৈতিক বিশ্লেষকদের",
    image: "/images/pol-1.jpg",
    imageAlt: "জনসভায় বক্তব্য ও রাজনৈতিক আলোচনা",
    href: "/news/pol-1",
  },
  {
    id: "pol-2",
    title: "সংসদীয় কার্যক্রমে স্বচ্ছতা ও জবাবদিহি বাড়াতে নতুন প্রস্তাবনা উপস্থাপন",
    image: "/images/news-2.jpg",
    imageAlt: "জাতীয় সংসদ ভবন",
    href: "/news/pol-2",
  },
  {
    id: "pol-3",
    title: "নির্বাচনী পরিবেশ ও আইনশৃঙ্খলা পরিস্থিতি পর্যালোচনায় জরুরি বৈঠক",
    image: "/images/news-7.jpg",
    imageAlt: "আইনশৃঙ্খলা রক্ষাকারী বাহিনীর সদস্যরা",
    href: "/news/pol-3",
  },
  {
    id: "pol-4",
    title: "স্থানীয় সরকার শক্তিশালী করতে জেলা ও উপজেলা পর্যায়ে নতুন নির্দেশনা",
    image: "/images/intl-2.jpg",
    imageAlt: "সংবাদ সম্মেলনে বক্তব্য",
    href: "/news/pol-4",
  },
];

export const OPINION_ITEMS: OpinionItem[] = [
  {
    id: "op-1",
    title: "দক্ষিণাঞ্চলের টেকসই উন্নয়নে খুলনাকে শিল্প ও প্রযুক্তি হাব হিসেবে গড়ে তোলা কেন জরুরি",
    author: "ড. মাহমুদ হাসান",
    role: "অর্থনীতি বিশ্লেষক",
    initials: "ম",
    image: "/images/news-1.jpg",
    imageAlt: "খুলনা ও দক্ষিণাঞ্চলের উন্নয়ন",
    href: "/news/op-1",
  },
  {
    id: "op-2",
    title: "সুন্দরবন রক্ষা মানেই বাংলাদেশের ভবিষ্যৎ রক্ষা: আমাদের করণীয় কী",
    author: "সাবিনা ইয়াসমিন",
    role: "পরিবেশ গবেষক",
    initials: "স",
    image: "/images/news-4.jpg",
    imageAlt: "সুন্দরবন ও বাংলাদেশের প্রকৃতি",
    href: "/news/op-2",
  },
  {
    id: "op-3",
    title: "তরুণদের কর্মসংস্থান ও দক্ষতা বৃদ্ধিতে কারিগরি শিক্ষার কোনো বিকল্প নেই",
    author: "তানভীর আহমেদ",
    role: "শিক্ষাবিদ ও কলামিস্ট",
    initials: "ত",
    image: "/images/news-2.jpg",
    imageAlt: "কারিগরি শিক্ষা ও তরুণদের কর্মসংস্থান",
    href: "/news/op-3",
  },
  {
    id: "op-4",
    title: "নগর যানজট ও জলাবদ্ধতা নিরসনে দীর্ঘমেয়াদি মাস্টারপ্ল্যান এখন সময়ের দাবি",
    author: "ফারহানা রহমান",
    role: "নগর পরিকল্পনাবিদ",
    initials: "ফ",
    image: "/images/news-10.jpg",
    imageAlt: "নগর পরিকল্পনা ও সড়ক যোগাযোগ",
    href: "/news/op-4",
  },
];

export const ENTERTAINMENT_NEWS: CategoryNewsItem[] = [
  {
    id: "ent-1",
    title: "ঢাকা ও খুলনায় শুরু হচ্ছে আন্তর্জাতিক চলচ্চিত্র উৎসব, প্রদর্শিত হবে শতাধিক সিনেমা",
    image: "/images/ent-1.jpg",
    imageAlt: "আন্তর্জাতিক চলচ্চিত্র উৎসবের দৃশ্য",
    href: "/news/ent-1",
  },
  {
    id: "ent-2",
    title: "শীতের সন্ধ্যায় মুক্তমঞ্চে জমজমাট সংগীত উৎসব ও কনসার্ট",
    image: "/images/ent-2.jpg",
    imageAlt: "মঞ্চে লাইভ কনসার্ট ও সংগীত পরিবেশনা",
    href: "/news/ent-2",
  },
  {
    id: "ent-3",
    title: "মঞ্চনাটকে নতুন প্রজন্মের দর্শক বাড়ছে, খুলনা ও ঢাকায় একাধিক নতুন নাটক",
    image: "/images/ent-3.jpg",
    imageAlt: "মঞ্চে নাট্য পরিবেশনা ও আলোকসজ্জা",
    href: "/news/ent-3",
  },
  {
    id: "ent-4",
    title: "ওটিটি প্ল্যাটফর্মে বাংলা কনটেন্টের বিশ্বজয়, বাড়ছে দেশীয় নির্মাতাদের চাহিদা",
    image: "/images/news-5.jpg",
    imageAlt: "গণমাধ্যম ও সংস্কৃতি সম্মেলন",
    href: "/news/ent-4",
  },
  {
    id: "ent-5",
    title: "বসন্ত উৎসব ও সাংস্কৃতিক আয়োজনে সাজছে দক্ষিণাঞ্চলের শিল্পকলা অঙ্গন",
    image: "/images/khulna-jessore.jpg",
    imageAlt: "উৎসবের রঙিন ফুলের বাগান",
    href: "/news/ent-5",
  },
];

export const EDUCATION_NEWS: CategoryNewsItem[] = [
  {
    id: "edu-1",
    title: "আধুনিক শ্রেণিকক্ষ ও ডিজিটাল ল্যাব স্থাপনে শিক্ষাপ্রতিষ্ঠানগুলোতে নতুন বরাদ্দ",
    image: "/images/edu-1.jpg",
    imageAlt: "আধুনিক শ্রেণিকক্ষ ও পাঠদান",
    href: "/news/edu-1",
  },
  {
    id: "edu-2",
    title: "বিশ্ববিদ্যালয়ের লাইব্রেরিতে ই-বুক ও আন্তর্জাতিক জার্নাল ব্যবহারের সুবিধা বাড়ছে",
    image: "/images/news-11.jpg",
    imageAlt: "বিশ্ববিদ্যালয়ের লাইব্রেরিতে শিক্ষার্থীরা",
    href: "/news/edu-2",
  },
  {
    id: "edu-3",
    title: "কৃষি ও বিজ্ঞান গবেষণায় তরুণ শিক্ষার্থীদের বৃত্তি প্রদানের নতুন উদ্যোগ",
    image: "/images/news-6.jpg",
    imageAlt: "কৃষি বিশ্ববিদ্যালয় ক্যাম্পাস",
    href: "/news/edu-3",
  },
  {
    id: "edu-4",
    title: "কারিগরি ও আইটি শিক্ষায় দক্ষ জনশক্তি তৈরিতে সমন্বিত পাঠ্যক্রম",
    image: "/images/news-5.jpg",
    imageAlt: "শিক্ষা ও দক্ষতা উন্নয়ন সেমিনার",
    href: "/news/edu-4",
  },
];

export const HEALTH_NEWS: CategoryNewsItem[] = [
  {
    id: "health-1",
    title: "জেলা ও উপজেলা হাসপাতালে জরুরি চিকিৎসাসেবা ও আধুনিক যন্ত্রপাতি বৃদ্ধি",
    image: "/images/health-1.jpg",
    imageAlt: "আধুনিক হাসপাতাল ভবন",
    href: "/news/health-1",
  },
  {
    id: "health-2",
    title: "ডায়াবেটিস নিয়ন্ত্রণে নিয়মিত পরীক্ষা ও খাদ্যাভ্যাস বদলের পরামর্শ চিকিৎসকদের",
    image: "/images/life-7.jpg",
    imageAlt: "রক্তে শর্করা পরীক্ষার যন্ত্র",
    href: "/news/health-2",
  },
  {
    id: "health-3",
    title: "শীতে নবজাতক ও শিশুদের সর্দি-কাশি থেকে সুরক্ষায় করণীয়",
    image: "/images/life-5.jpg",
    imageAlt: "শীতের উষ্ণ পোশাকে শিশু",
    href: "/news/health-3",
  },
  {
    id: "health-4",
    title: "ডেঙ্গু ও মশাবাহিত রোগ প্রতিরোধে সচেতনতা বাড়ানোর আহ্বান",
    image: "/images/life-3.jpg",
    imageAlt: "মশার প্রতীকী ছবি",
    href: "/news/health-4",
  },
];

export const IT_NEWS: CategoryNewsItem[] = [
  {
    id: "it-1",
    title: "কৃত্রিম বুদ্ধিমত্তা ও ক্লাউড প্রযুক্তিতে বাংলাদেশের তরুণদের নতুন উদ্ভাবন",
    image: "/images/it-1.jpg",
    imageAlt: "ল্যাপটপ ও আধুনিক প্রযুক্তি",
    href: "/news/it-1",
  },
  {
    id: "it-2",
    title: "স্টার্টআপ ও সফটওয়্যার রপ্তানিতে খুলনার আইটি উদ্যোক্তাদের এগিয়ে যাওয়া",
    image: "/images/news-5.jpg",
    imageAlt: "প্রযুক্তি ও স্টার্টআপ সম্মেলন",
    href: "/news/it-2",
  },
  {
    id: "it-3",
    title: "ডিজিটাল লেনদেন ও সাইবার নিরাপত্তা নিশ্চিতে নতুন সতর্কতা",
    image: "/images/econ-3.jpg",
    imageAlt: "ডিজিটাল ফিনটেক ও নিরাপত্তা",
    href: "/news/it-3",
  },
  {
    id: "it-4",
    title: "স্মার্টফোন ব্যবহারে চোখ ও ঘুমের সুরক্ষায় কার্যকর ৫টি উপায়",
    image: "/images/intl-1.jpg",
    imageAlt: "স্মার্টফোন ব্যবহারের দৃশ্য",
    href: "/news/it-4",
  },
];

export const LITERATURE_NEWS: CategoryNewsItem[] = [
  {
    id: "lit-1",
    title: "অমর একুশে বইমেলা ও বিভাগীয় বই উৎসব ঘিরে লেখক-পাঠকদের ব্যাপক প্রস্তুতি",
    image: "/images/lit-1.jpg",
    imageAlt: "সাজানো বইয়ের তাক ও সাহিত্য ভান্ডার",
    href: "/news/lit-1",
  },
  {
    id: "lit-2",
    title: "বাঙালির লোকসংস্কৃতি ও বাউল দর্শনে মানবতাবাদের চিরন্তন সুর",
    image: "/images/islam-2.jpg",
    imageAlt: "ঐতিহ্যবাহী লিপি ও শিল্পকলা",
    href: "/news/lit-2",
  },
  {
    id: "lit-3",
    title: "প্রাচীন পাণ্ডুলিপি ও ঐতিহাসিক গ্রন্থ সংরক্ষণে ডিজিটাল আর্কাইভ উদ্যোগ",
    image: "/images/islam-4.jpg",
    imageAlt: "প্রাচীন পাণ্ডুলিপির দৃশ্য",
    href: "/news/lit-3",
  },
  {
    id: "lit-4",
    title: "পাঠাভ্যাস বাড়াতে শিক্ষাপ্রতিষ্ঠানগুলোতে চালু হচ্ছে ছোট গল্প ও কবিতার আসর",
    image: "/images/news-11.jpg",
    imageAlt: "লাইব্রেরিতে বই পড়ছেন শিক্ষার্থীরা",
    href: "/news/lit-4",
  },
];

export const CHITRA_BICHITRA_NEWS: CategoryNewsItem[] = [
  {
    id: "chitra-1",
    title: "প্রকৃতির বিস্ময়: পাহাড়ের বুক চিরে নেমে আসা অপরূপ ঝর্ণা ও সবুজ অরণ্য",
    image: "/images/chitra-1.jpg",
    imageAlt: "পাহাড়ি ঝর্ণা ও সবুজ প্রকৃতি",
    href: "/news/chitra-1",
  },
  {
    id: "chitra-2",
    title: "সুন্দরবনের গহিনে ম্যানগ্রোভ ও বন্যপ্রাণীর অদ্ভুত জীবনধারা",
    image: "/images/news-4.jpg",
    imageAlt: "সুন্দরবনের ম্যানগ্রোভ বনাঞ্চল",
    href: "/news/chitra-2",
  },
  {
    id: "chitra-3",
    title: "তিস্তার দুই পাড়ে পাল্টে যাওয়া নদীর রূপ ও জনজীবনের গল্প",
    image: "/images/intl-5.jpg",
    imageAlt: "পাহাড়ি নদী ও প্রাকৃতিক দৃশ্য",
    href: "/news/chitra-3",
  },
  {
    id: "chitra-4",
    title: "শীতের সকালে গদখালীর রঙিন ফুলের সমুদ্র দেখে মুগ্ধ পর্যটকরা",
    image: "/images/khulna-jessore.jpg",
    imageAlt: "যশোরের গদখালীর রঙিন ফুলের বাগান",
    href: "/news/chitra-4",
  },
];

export const SOCIAL_MEDIA_NEWS: CategoryNewsItem[] = [
  {
    id: "social-1",
    title: "সামাজিক যোগাযোগমাধ্যমে গুজব রুখতে সচেতনতা ও ফ্যাক্ট-চেকিংয়ের গুরুত্ব",
    image: "/images/social-1.jpg",
    imageAlt: "সামাজিক যোগাযোগমাধ্যম ব্যবহারের প্রতীকী ছবি",
    href: "/news/social-1",
  },
  {
    id: "social-2",
    title: "ফেসবুক ও ইউটিউবে ভাইরাল রূপসা নদীর গোধূলিবেলার অপরূপ দৃশ্য",
    image: "/images/news-12.jpg",
    imageAlt: "রূপসা নদীতে বিকালের নৌকা",
    href: "/news/social-2",
  },
  {
    id: "social-3",
    title: "তরুণ কনটেন্ট ক্রিয়েটরদের সাফল্যে বাড়ছে ডিজিটাল অর্থনীতির পরিধি",
    image: "/images/intl-1.jpg",
    imageAlt: "স্মার্টফোনে কনটেন্ট তৈরি",
    href: "/news/social-3",
  },
  {
    id: "social-4",
    title: "মাঠে জয়ের পর সামাজিক মাধ্যমে সমর্থকদের অভিনন্দন ও উৎসবের বন্যা",
    image: "/images/sports-4.jpg",
    imageAlt: "খেলার মাঠে জয়ের উদযাপন",
    href: "/news/social-4",
  },
];
