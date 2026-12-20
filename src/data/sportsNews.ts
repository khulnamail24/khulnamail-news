export interface SportsNewsItem {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  href: string;
}

export const SPORTS_LEAD_STORY: SportsNewsItem = {
  id: "sports-lead",
  title: "বিশ্ব ক্রিকেটে নতুন রেকর্ড, উত্তেজনাপূর্ণ ম্যাচে জয়ের পর সমর্থকদের বাঁধভাঙা উচ্ছ্বাস",
  image: "/images/sports-1.jpg",
  imageAlt: "আন্তর্জাতিক ক্রিকেট ম্যাচে বাংলাদেশি বোলারের বোলিংয়ের মুহূর্ত",
  href: "/news/sports-lead",
};

export const SPORTS_GRID_STORIES: SportsNewsItem[] = [
  {
    id: "sports-g1",
    title: "ডি ফ্রিতে লিটনের ব্যাট হাসবে: মিরাজ",
    image: "/images/sports-2.jpg",
    imageAlt: "মিরপুর শেরেবাংলা জাতীয় ক্রিকেট স্টেডিয়াম",
    href: "/news/sports-g1",
  },
  {
    id: "sports-g2",
    title: "ফ্র্যাঞ্চাইজি লিগ ঘিরে নতুন চুক্তি, বাড়ছে পুরস্কারের অঙ্ক ও আকর্ষণ",
    image: "/images/sports-3.jpg",
    imageAlt: "রাতের আলোয় ক্রিকেট স্টেডিয়ামে দর্শকপূর্ণ ম্যাচ",
    href: "/news/sports-g2",
  },
  {
    id: "sports-g3",
    title: "ঘরোয়া ক্রিকেটে শৃঙ্খলা ফেরাতে কঠোর পদক্ষেপ নিচ্ছে বোর্ড",
    image: "/images/news-9.jpg",
    imageAlt: "ক্রিকেট নেটে অনুশীলনরত খেলোয়াড়রা",
    href: "/news/sports-g3",
  },
  {
    id: "sports-g4",
    title: "জোড়া গোলে নতুন মাইলফলক স্পর্শ করলেন তারকা ফরোয়ার্ড",
    image: "/images/sports-4.jpg",
    imageAlt: "গোল করার পর ফুটবলারের উদযাপন",
    href: "/news/sports-g4",
  },
];

export const SPORTS_BOTTOM_STORIES: SportsNewsItem[] = [
  {
    id: "sports-b1",
    title: "নতুন মৌসুমের জন্য তারকা ওপেনারকে রেকর্ড প্রস্তাব দিল ফ্র্যাঞ্চাইজি",
    image: "/images/sports-5.jpg",
    imageAlt: "ক্রিকেট ম্যাচে ব্যাটারের শট খেলার দৃশ্য",
    href: "/news/sports-b1",
  },
  {
    id: "sports-b2",
    title: "বিশ্বকাপে সরাসরি খেলার লক্ষ্যে নতুন প্রস্তুতি শুরু করল দলগুলো",
    image: "/images/sports-6.jpg",
    imageAlt: "ফুটবল স্টেডিয়ামে আন্তর্জাতিক ম্যাচ",
    href: "/news/sports-b2",
  },
  {
    id: "sports-b3",
    title: "শেষ মুহূর্তের গোলে রোমাঞ্চকর জয় তুলে নিল স্বাগতিকরা",
    image: "/images/sports-7.jpg",
    imageAlt: "ম্যাচ জয়ের পর ফুটবল খেলোয়াড়দের উদযাপন",
    href: "/news/sports-b3",
  },
  {
    id: "sports-b4",
    title: "বড় ম্যাচ সামনে রেখে প্রতিপক্ষকে হারানোর প্রত্যয় কোচ ও অধিনায়কের",
    image: "/images/sports-8.jpg",
    imageAlt: "ফুটবল ম্যাচে বলের জন্য দুই খেলোয়াড়ের লড়াই",
    href: "/news/sports-b4",
  },
  {
    id: "sports-b5",
    title: "সংবাদ সম্মেলনে সূচি ও চোট নিয়ে স্পষ্ট বার্তা দিলেন প্রধান কোচ",
    image: "/images/sports-9.jpg",
    imageAlt: "ম্যাচ-পরবর্তী সংবাদ সম্মেলনে কোচ",
    href: "/news/sports-b5",
  },
];
