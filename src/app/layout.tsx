import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "খুলনা মেইল | Khulna Mail",
  description: "খুলনা মেইল — সত্য ও বস্তুনিষ্ঠ সংবাদের নির্ভরযোগ্য ঠিকানা।",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${plusJakartaSans.variable} h-full scroll-smooth antialiased`}
    >
      <body
        id="top"
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground font-sans transition-colors"
      >
        {children}
      </body>
    </html>
  );
}
