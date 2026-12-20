export interface EconomyNewsItem {
  id: string;
  title: string;
  summary?: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const ECONOMY_LEAD_STORY: EconomyNewsItem = {
  id: "econ-lead",
  title: "নিত্যপণ্য আমদানি: বড়দের দাপট কমাতে আসছে নতুন মডেল",
  summary:
    "নিত্যপণ্যের বড় চালান আমদানিতে এত দিন মূলধনের জোরে এগিয়ে ছিল হাতে গোনা কয়েকটি প্রতিষ্ঠান। বিপুল বিনিয়োগের সামর্থ্য না থাকায় নতুন উদ্যোক্তাদের পক্ষে এ বাজারে প্রবেশের সুযোগ প্রায় ছিলই না।",
  image: "/images/econ-1.jpg",
  imageAlt: "বাণিজ্য ও অর্থনীতি বিষয়ক গুরুত্বপূর্ণ বৈঠক",
  href: "/news/econ-lead",
};

export const ECONOMY_GRID_STORIES: EconomyNewsItem[] = [
  {
    id: "econ-g1",
    title: "শিক্ষার্থীদের ব্যাংক হিসাব: মূল্যস্ফীতির প্রভাব খুদে শিক্ষার্থীদের সঞ্চয়ে",
    image: "/images/econ-2.jpg",
    imageAlt: "ব্যাংক ভবন ও সঞ্চয়ের প্রতীকী ছবি",
    href: "/news/econ-g1",
  },
  {
    id: "econ-g2",
    title: "ক্রিপ্টোকারেন্সি: ক্রিপ্টো চুরিতে সব রেকর্ড ভাঙল",
    image: "/images/econ-3.jpg",
    imageAlt: "বিটকয়েন ও ডিজিটাল মুদ্রার প্রতীকী ছবি",
    href: "/news/econ-g2",
  },
  {
    id: "econ-g3",
    title: "অর্থবছরের প্রথম পাঁচ মাস: প্রবাসী আয়ের ৪৩ শতাংশ আসে তিন দেশ থেকে",
    image: "/images/econ-4.jpg",
    imageAlt: "বাংলাদেশি টাকা ও প্রবাসী আয়",
    href: "/news/econ-g3",
  },
  {
    id: "econ-g4",
    title: "সোনার দামে বড় পতন, ভরিতে কমেছে ৩১৫০ টাকা",
    image: "/images/econ-5.jpg",
    imageAlt: "স্বর্ণালংকারের দোকান ও গহনা",
    href: "/news/econ-g4",
  },
];
