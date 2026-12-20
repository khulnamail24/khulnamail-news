export interface IslamicNewsItem {
  id: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const ISLAMIC_LEAD_STORY: IslamicNewsItem = {
  id: "islam-lead",
  title: "আত্মশুদ্ধি মুমিনের প্রশংসনীয় গুণ",
  summary:
    "ইসলাম মানুষের বাহ্যিক পরিচ্ছন্নতার পাশাপাশি অন্তরের পরিশুদ্ধতার ওপরও বিশেষ গুরুত্ব দিয়েছে। কারণ মানুষের যাবতীয় কথা, কাজ ও আচরণের মূল উৎস তার অন্তর।",
  image: "/images/islam-1.jpg",
  imageAlt: "সূর্যাস্তের আলোয় মসজিদের গম্বুজ ও মিনারের দৃশ্য",
  href: "/news/islam-lead",
};

export const ISLAMIC_TOP_STORIES: IslamicNewsItem[] = [
  {
    id: "islam-t1",
    title: "ইস্তিগফারের বরকতে পূরণ হলো রুটিওয়ালার জীবনের শেষ ইচ্ছা",
    summary:
      "নিয়মিত ইস্তিগফার ও আল্লাহর ওপর ভরসা রাখলে কঠিন বিপদ থেকেও উত্তরণের পথ খুলে যায় এবং অন্তরে প্রশান্তি নেমে আসে।",
    image: "/images/islam-2.jpg",
    imageAlt: "ইসলামী শিল্পকলা ও ক্যালিগ্রাফির দৃশ্য",
    href: "/news/islam-t1",
  },
  {
    id: "islam-t2",
    title: "ইবাদত কবুল হওয়া নিয়ে মুমিনের ভয় থাকা উচিত",
    summary:
      "ইবাদত করার পর অহংকার নয়, বরং বিনয় ও আল্লাহর কাছে কবুলিয়াতের আশা-ভয় নিয়ে জীবন পরিচালনা করাই মুমিনের বৈশিষ্ট্য।",
    image: "/images/islam-3.jpg",
    imageAlt: "রাতের আলোকসজ্জায় সুন্দর মসজিদ",
    href: "/news/islam-t2",
  },
];

export const ISLAMIC_BOTTOM_STORIES: IslamicNewsItem[] = [
  {
    id: "islam-b1",
    title: "যেভাবে ফুরিয়ে যায় মুমিনের সময় ও বয়স",
    summary:
      "মানুষের জীবনের প্রতিটি মুহূর্ত অত্যন্ত মূল্যবান; অপ্রয়োজনীয় কাজে সময় নষ্ট না করে নেক আমল ও কল্যাণকর কাজে ব্যয় করা জরুরি।",
    image: "/images/islam-4.jpg",
    imageAlt: "পবিত্র কুরআন শরিফের দৃশ্য",
    href: "/news/islam-b1",
  },
  {
    id: "islam-b2",
    title: "মুমিনের সাফল্যের অন্যতম চাবিকাঠি হলো দোয়া",
    summary:
      "বিনম্র চিত্তে আল্লাহর দরবারে দোয়া করা মুমিনের সবচেয়ে শক্তিশালী অবলম্বন, যা দুনিয়া ও আখিরাতের কল্যাণ নিশ্চিত করে।",
    image: "/images/islam-5.jpg",
    imageAlt: "বাংলাদেশের দৃষ্টিনন্দন শাহী জামে মসজিদ",
    href: "/news/islam-b2",
  },
];
