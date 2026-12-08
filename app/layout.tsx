import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import MainNavigation from "./components/MainNavigation";
import Footer from "./components/Footer";
import FirmSchema from "./components/FirmSchema";
import { OG_IMAGE, SITE_URL } from "./lib/site";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import Contact from "./sections/Contact";
import Analytics from "./components/Analytics";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NYC Employment & Civil Rights Lawyer | Massimi Law PLLC",
    template: "%s | Massimi Law PLLC",
  },
  description:
    "Jessica Massimi represents New Yorkers in employment discrimination, sexual harassment, pregnancy discrimination, wrongful termination, police misconduct and false arrest cases. Free case review. No fee unless we win.",
  openGraph: { siteName: "Massimi Law PLLC", locale: "en_US", type: "website", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <MainNavigation />
        {children}
        <Contact />
        <Footer />
        <FirmSchema />
        <Analytics />
        <VercelAnalytics />
      </body>
    </html>
  );
}
