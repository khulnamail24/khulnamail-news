export interface VideoNewsItem {
  id: string;
  title: string;
  thumbnail: string;
  thumbnailAlt: string;
  channelName: string;
  youtubeId?: string;
  youtubeUrl: string;
}

export const FEATURED_VIDEOS: VideoNewsItem[] = [
  {
    id: "vid-1",
    title: "রূপসা সেতু ও আধুনিক সড়ক প্রকল্পে বদলে যাচ্ছে খুলনার যোগাযোগ ব্যবস্থা | বিশেষ প্রতিবেদন",
    thumbnail: "/images/news-1.jpg",
    thumbnailAlt: "খুলনার রূপসা সেতু ও আধুনিক সড়ক প্রকল্প",
    channelName: "খুলনা মেইল",
    youtubeUrl: "#video-1",
  },
  {
    id: "vid-2",
    title: "তিন মাস পর পর্যটকদের জন্য খুলেছে সুন্দরবন: ভ্রমণের নতুন নিয়ম ও আকর্ষণ | গ্রাউন্ড রিপোর্ট",
    thumbnail: "/images/news-4.jpg",
    thumbnailAlt: "সুন্দরবনের নদীতে পর্যটকবাহী নৌকা",
    channelName: "খুলনা মেইল",
    youtubeUrl: "#video-2",
  },
];

export const MORE_VIDEOS: VideoNewsItem[] = [
  {
    id: "vid-3",
    title: "বিশ্ব ক্রিকেটে দুর্দান্ত বোলিং পারফরম্যান্স, জয়ের পর সমর্থকদের বাঁধভাঙা উচ্ছ্বাস",
    thumbnail: "/images/sports-1.jpg",
    thumbnailAlt: "আন্তর্জাতিক ক্রিকেট ম্যাচে বোলিংয়ের মুহূর্ত",
    channelName: "খুলনা মেইল স্পোর্টস",
    youtubeUrl: "#video-3",
  },
  {
    id: "vid-4",
    title: "মোংলা বন্দরে রেকর্ড পণ্য খালাস: দক্ষিণাঞ্চলের অর্থনীতিতে নতুন গতি",
    thumbnail: "/images/news-3.jpg",
    thumbnailAlt: "মোংলা বন্দরে পণ্যবাহী জাহাজ ও কন্টেইনার",
    channelName: "খুলনা মেইল",
    youtubeUrl: "#video-4",
  },
  {
    id: "vid-5",
    title: "শেষ মুহূর্তের গোলে রোমাঞ্চকর জয়: ম্যাচ হাইলাইটস ও সেরা মুহূর্ত",
    thumbnail: "/images/sports-4.jpg",
    thumbnailAlt: "ফুটবল ম্যাচে গোল উদযাপন",
    channelName: "খুলনা মেইল স্পোর্টস",
    youtubeUrl: "#video-5",
  },
  {
    id: "vid-6",
    title: "যশোরের গদখালীর রঙিন ফুলের বাগান: বসন্তের আগে ফুলচাষিদের ব্যস্ত সময়",
    thumbnail: "/images/khulna-jessore.jpg",
    thumbnailAlt: "যশোরের গদখালীর রঙিন ফুলের বাগান",
    channelName: "খুলনা মেইল",
    youtubeUrl: "#video-6",
  },
];
