import type { Metadata } from "next";
import { DM_Sans, Figtree, Geist, Inter, Urbanist } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter-face", subsets: ["latin"] });
// Only used by the website font picker, so don't preload them.
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], preload: false });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], preload: false });
const urbanist = Urbanist({ variable: "--font-urbanist", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  title: "Creators.app",
  description: "Get paid for your time, and let brands come to you.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [geist, inter, figtree, dmSans, urbanist].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={`${fonts} antialiased`}>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
