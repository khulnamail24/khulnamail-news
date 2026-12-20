export interface NavSubItem {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export interface SocialItem {
  id: "youtube" | "facebook" | "x" | "linkedin";
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "সর্বশেষ", href: "#latest" },
  { label: "জাতীয়", href: "#national" },
  { label: "রাজনীতি", href: "#politics" },
  { label: "আন্তর্জাতিক", href: "#international" },
  {
    label: "সারাদেশ",
    href: "#country",
    children: [
      { label: "খুলনা", href: "#khulna" },
      { label: "ঢাকা", href: "#dhaka" },
      { label: "চট্টগ্রাম", href: "#chattogram" },
      { label: "রাজশাহী", href: "#rajshahi" },
      { label: "সিলেট", href: "#sylhet" },
      { label: "বরিশাল", href: "#barishal" },
      { label: "রংপুর", href: "#rangpur" },
      { label: "ময়মনসিংহ", href: "#mymensingh" },
    ],
  },
  { label: "অর্থনীতি", href: "#economy" },
  {
    label: "স্পোর্টস",
    href: "#sports",
    children: [
      { label: "ক্রিকেট", href: "#cricket" },
      { label: "ফুটবল", href: "#football" },
      { label: "অন্যান্য খেলা", href: "#other-sports" },
    ],
  },
  { label: "বিনোদন", href: "#entertainment" },
  { label: "লাইফস্টাইল", href: "#lifestyle" },
  { label: "ইসলাম", href: "#islam" },
  { label: "তথ্য-প্রযুক্তি", href: "#tech" },
  { label: "অটোমোবাইল", href: "#automobile" },
  { label: "শিক্ষা", href: "#education" },
  {
    label: "অন্যান্য",
    href: "#others",
    children: [
      { label: "মতামত", href: "#opinion" },
      { label: "স্বাস্থ্য", href: "#health" },
      { label: "চাকরি", href: "#jobs" },
      { label: "প্রবাস", href: "#probash" },
      { label: "ভ্রমণ", href: "#travel" },
      { label: "সাহিত্য", href: "#literature" },
    ],
  },
];

export const SOCIAL_LINKS: SocialItem[] = [
  { id: "youtube", label: "YouTube", href: "#youtube" },
  { id: "facebook", label: "Facebook", href: "#facebook" },
  { id: "x", label: "X", href: "#x" },
  { id: "linkedin", label: "LinkedIn", href: "#linkedin" },
];
