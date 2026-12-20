export interface ShortVideoItem {
  id: string;
  title: string;
  channelName: string;
  thumbnail: string;
  thumbnailAlt: string;
  caption?: string;
  youtubeId?: string;
}

export const SHORTS_ITEMS: ShortVideoItem[] = [
  {
    id: "short-1",
    title: "রূপসা সেতু ও নতুন সড়ক উন্নয়নে বদলে যাচ্ছে খুলনার চেহারা",
    channelName: "খুলনা মেইল",
    thumbnail: "/images/news-1.jpg",
    thumbnailAlt: "খুলনার রূপসা সেতু ও যানবাহন চলাচল",
    caption: "নতুন অবকাঠামো উন্নয়নে খুলনা মহানগরীতে গতি",
  },
  {
    id: "short-2",
    title: "গদখালীর রঙিন ফুলের বাগানে বসন্তের আগাম প্রস্তুতি",
    channelName: "খুলনা মেইল",
    thumbnail: "/images/khulna-jessore.jpg",
    thumbnailAlt: "যশোরের গদখালীর ফুলের বাগান",
    caption: "গোলাপ ও গাঁদা ফুলে রঙিন যশোরের গদখালী",
  },
  {
    id: "short-3",
    title: "সকালজুড়ে ঘন কুয়াশা, খুলনাঞ্চলে নামল শীতের তাপমাত্রা",
    channelName: "খুলনা মেইল",
    thumbnail: "/images/news-12.jpg",
    thumbnailAlt: "কুয়াশাচ্ছন্ন সকালে রূপসা নদীতে নৌকা",
    caption: "শীতের সকালে নদীপারে কুয়াশার চাদর",
  },
  {
    id: "short-4",
    title: "তিন মাস বন্ধ থাকার পর পর্যটকদের জন্য খুলেছে সুন্দরবন",
    channelName: "খুলনা মেইল",
    thumbnail: "/images/news-4.jpg",
    thumbnailAlt: "সুন্দরবনের সবুজ নদী ও নৌকা",
    caption: "সুন্দরবনে দেশি-বিদেশি পর্যটকের ভিড়",
  },
  {
    id: "short-5",
    title: "ক্রিকেট মাঠে দুর্দান্ত বোলিং পারফরম্যান্সে উচ্ছ্বসিত দর্শকরা",
    channelName: "খুলনা মেইল স্পোর্টস",
    thumbnail: "/images/sports-1.jpg",
    thumbnailAlt: "আন্তর্জাতিক ক্রিকেট ম্যাচে বোলিংয়ের মুহূর্ত",
    caption: "মাঠে জয়ের পর দর্শকদের বাঁধভাঙা উল্লাস",
  },
  {
    id: "short-6",
    title: "মোংলা বন্দরে রেকর্ড পণ্য খালাস, রাজস্ব আয়ে নতুন মাইলফলক",
    channelName: "খুলনা মেইল",
    thumbnail: "/images/news-3.jpg",
    thumbnailAlt: "মোংলা বন্দরের কন্টেইনার টার্মিনাল",
    caption: "ব্যস্ত সময় পার করছে মোংলা সমুদ্র বন্দর",
  },
  {
    id: "short-7",
    title: "বিজয় দিবসে জাতীয় স্মৃতিসৌধে সর্বস্তরের মানুষের শ্রদ্ধাঞ্জলি",
    channelName: "খুলনা মেইল",
    thumbnail: "/images/lead-news.jpg",
    thumbnailAlt: "জাতীয় স্মৃতিসৌধে জনতার ঢল",
    caption: "শহীদদের শ্রদ্ধা জানাতে ভোর থেকেই জনতার ঢল",
  },
];
