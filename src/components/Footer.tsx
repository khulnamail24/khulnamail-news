import Image from "next/image";
import Link from "next/link";
import { SOCIAL_LINKS, SocialItem } from "@/data/navigation";

const CATEGORY_LINKS = [
  { label: "বাংলাদেশ", href: "/#bangladesh" },
  { label: "খুলনাঞ্চল", href: "/#khulna" },
  { label: "আন্তর্জাতিক", href: "/#international" },
  { label: "রাজনীতি", href: "/#politics" },
  { label: "অর্থ ও বানিজ্য", href: "/#economy" },
  { label: "মাঠে ময়দানে", href: "/#sports" },
  { label: "বিনোদন", href: "/#entertainment" },
  { label: "শিক্ষা", href: "/#education" },
  { label: "ইসলাম ও জীবন", href: "/#islam" },
  { label: "স্বাস্থ্য", href: "/#health" },
  { label: "মতামত", href: "/#opinion" },
  { label: "ফটো ও ভিডিও", href: "/#photo-gallery" },
];

const KHULNA_DISTRICT_LINKS = [
  "খুলনা",
  "যশোর",
  "সাতক্ষীরা",
  "বাগেরহাট",
  "কুষ্টিয়া",
  "ঝিনাইদহ",
  "চুয়াডাঙ্গা",
  "মাগুরা",
  "মেহেরপুর",
  "নড়াইল",
];

const POLICY_LINKS = [
  { label: "আমাদের সম্পর্কে", href: "#about" },
  { label: "বিজ্ঞাপন", href: "#advertise" },
  { label: "গোপনীয়তা নীতি", href: "#privacy" },
  { label: "যোগাযোগ", href: "#contact" },
];

function FooterSocialIcon({ id }: { id: SocialItem["id"] }) {
  switch (id) {
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px] text-[#FF0000]" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px] text-[#1877F2]" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="h-[16px] w-[16px] text-[#111827] dark:text-slate-100" fill="currentColor" aria-hidden="true">
          <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.5L6.4 22H3.3l7.3-8.4L.8 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-[#0A66C2]" fill="currentColor" aria-hidden="true">
          <path d="M6.9 8.6H3.4V20h3.5V8.6ZM5.2 3.4a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.6 13.5c0-3.3-1.8-5.1-4.5-5.1-1.6 0-2.7.9-3.2 1.7V8.6H9.5c.1.8 0 11.4 0 11.4H13v-6.4c0-.3 0-.7.1-.9.3-.7.9-1.4 2-1.4 1.4 0 2 1.1 2 2.6V20h3.5v-6.5Z" />
        </svg>
      );
  }
}

export default function Footer() {
  return (
    <footer className="mt-auto w-full pb-[42px]">
      {/* Top Dual-Color Brand Stripe */}
      <div
        className="h-1 w-full bg-[linear-gradient(90deg,#DC0000_0%,#C80000_44%,#026B06_56%,#035B07_100%)]"
        aria-hidden="true"
      />

      {/* Main Footer Content with Full-Area Dot Pattern */}
      <div className="relative overflow-hidden border-t border-slate-200 bg-[#F7F9F7] dark:border-slate-800 dark:bg-[#141820]">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[radial-gradient(#149184_1.35px,transparent_1.35px)] [background-size:9px_9px] opacity-[0.38] dark:bg-[radial-gradient(#2dd4bf_1.35px,transparent_1.35px)] dark:opacity-[0.22]" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1: Brand & Office Info */}
            <div className="lg:col-span-4">
              <div className="max-w-sm bg-[#F7F9F7] px-3.5 py-2.5 shadow-[0_0_20px_10px_#F7F9F7] dark:bg-[#141820] dark:shadow-[0_0_20px_10px_#141820]">
                <Link href="/" aria-label="খুলনা মেইল হোম" className="inline-block">
                  <Image
                    src="/logo.png"
                    alt="খুলনা মেইল"
                    width={1024}
                    height={341}
                    className="h-[56px] w-auto"
                  />
                </Link>

                <p className="mt-3 text-[15px] leading-[1.6] text-slate-600 dark:text-slate-300">
                  সত্য ও বস্তুনিষ্ঠ সংবাদের নির্ভরযোগ্য ঠিকানা। খুলনাসহ সারাদেশের সর্বশেষ সংবাদ
                  পড়ুন খুলনা মেইলে।
                </p>

                <div className="mt-4 space-y-1.5 text-[14px] text-slate-700 dark:text-slate-300">
                  <p>
                    <span className="font-bold text-slate-900 dark:text-white">
                      কার্যালয়:
                    </span>{" "}
                    কেডিএ এভিনিউ, খুলনা-৯১০০
                  </p>
                  <p>
                    <span className="font-bold text-slate-900 dark:text-white">
                      ইমেইল:
                    </span>{" "}
                    <a
                      href="mailto:khulnamail24@gmail.com"
                      className="transition hover:text-brand-green dark:hover:text-emerald-400"
                    >
                      khulnamail24@gmail.com
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Column 2: Categories */}
            <div className="self-start bg-[#F7F9F7] px-3.5 py-2.5 shadow-[0_0_20px_10px_#F7F9F7] dark:bg-[#141820] dark:shadow-[0_0_20px_10px_#141820] lg:col-span-3">
              <h3 className="mb-3 border-b-2 border-brand-green pb-1.5 text-[17px] font-bold text-[#141715] dark:text-white">
                বিভাগসমূহ
              </h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[14.5px] font-medium text-slate-700 dark:text-slate-300">
                {CATEGORY_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-brand-green dark:hover:text-emerald-400"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Khulna Districts */}
            <div className="self-start bg-[#F7F9F7] px-3.5 py-2.5 shadow-[0_0_20px_10px_#F7F9F7] dark:bg-[#141820] dark:shadow-[0_0_20px_10px_#141820] lg:col-span-2">
              <h3 className="mb-3 border-b-2 border-brand-red pb-1.5 text-[17px] font-bold text-[#141715] dark:text-white">
                খুলনাঞ্চল
              </h3>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-[14.5px] font-medium text-slate-700 dark:text-slate-300">
                {KHULNA_DISTRICT_LINKS.map((district) => (
                  <li key={district}>
                    <Link
                      href="/#khulna"
                      className="transition-colors hover:text-brand-red dark:hover:text-red-400"
                    >
                      {district}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Social & Policies */}
            <div className="self-start bg-[#F7F9F7] px-3.5 py-2.5 shadow-[0_0_20px_10px_#F7F9F7] dark:bg-[#141820] dark:shadow-[0_0_20px_10px_#141820] lg:col-span-3">
              <h3 className="mb-3 border-b-2 border-brand-green pb-1.5 text-[17px] font-bold text-[#141715] dark:text-white">
                সংযুক্ত থাকুন
              </h3>

              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white shadow-xs transition hover:scale-105 hover:border-brand-green/40 dark:border-slate-700 dark:bg-[#1e2430]"
                  >
                    <FooterSocialIcon id={item.id} />
                  </a>
                ))}
              </div>

              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px] font-medium text-slate-600 dark:text-slate-300">
                {POLICY_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-brand-green dark:hover:text-emerald-400"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="bg-[#1F2225] text-slate-300 dark:bg-[#0d1016]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-3.5 text-center text-[13.5px] sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; ২০২৬ খুলনা মেইল। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="text-slate-400">খুলনা, বাংলাদেশ থেকে প্রকাশিত</p>
        </div>
      </div>
    </footer>
  );
}
