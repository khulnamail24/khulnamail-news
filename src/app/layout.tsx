import type { Metadata } from "next";
import { Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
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
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${plusJakartaSans.variable} h-full scroll-smooth antialiased`}
    >
      <body
        id="top"
        className="min-h-full flex flex-col bg-background text-foreground font-sans transition-colors"
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
