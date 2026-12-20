export interface LifestyleNewsItem {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const LIFESTYLE_LEAD_STORY: LifestyleNewsItem = {
  id: "life-lead",
  title: "লাইফস্টাইল পরিবর্তনে মেডিটেশন",
  image: "/images/life-1.jpg",
  imageAlt: "সবুজ পার্কে প্রশান্ত পরিবেশে মেডিটেশন ও সময় কাটানো",
  href: "/news/life-lead",
};

export const LIFESTYLE_GRID_STORIES: LifestyleNewsItem[] = [
  {
    id: "life-g1",
    title: "শীতে চুলের যত্ন",
    image: "/images/life-2.jpg",
    imageAlt: "শীতকালে চুলের যত্ন নেওয়ার দৃশ্য",
    href: "/news/life-g1",
  },
  {
    id: "life-g2",
    title: "কাদের মশা বেশি কামড়ায়?",
    image: "/images/life-3.jpg",
    imageAlt: "মশার ক্লোজ-আপ ছবি",
    href: "/news/life-g2",
  },
  {
    id: "life-g3",
    title: "কোন ধরনের শীতের পোশাক কিনবেন",
    image: "/images/life-4.jpg",
    imageAlt: "শীতের উষ্ণ পোশাক ও মাফলার",
    href: "/news/life-g3",
  },
  {
    id: "life-g4",
    title: "শীতে নবজাতকের জন্য বাড়তি সতর্কতা",
    image: "/images/life-5.jpg",
    imageAlt: "উষ্ণ কাপড়ে ঘুমন্ত নবজাতক",
    href: "/news/life-g4",
  },
  {
    id: "life-g5",
    title: "ফুলকপি খিচুড়ির সহজ রেসিপি",
    image: "/images/life-6.jpg",
    imageAlt: "গরম ও সুস্বাদু বাঙালি খিচুড়ি",
    href: "/news/life-g5",
  },
  {
    id: "life-g6",
    title: "বয়স ৩০: রাতে কাঁপুনি দিয়ে ঘুম ভেঙে যায়? হতে পারে ডায়াবেটিস",
    image: "/images/life-7.jpg",
    imageAlt: "ডায়াবেটিস বা রক্তে শর্করা পরীক্ষার যন্ত্র",
    href: "/news/life-g6",
  },
];
