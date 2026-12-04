import type { Metadata } from "next";
import { DM_Serif_Display, Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

const editorial = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-editorial",
});

const bangla = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bn",
});

export const metadata: Metadata = {
  title: "HerRise Health",
  description: "Trusted health education, a private wellness log, and a path to professional care for women in Bangladesh.",
  // Browser translation rewrites text nodes and crashes React (insertBefore/removeChild). The app has its own bn/en switch.
  other: { google: "notranslate" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" translate="no" className={`${display.variable} ${body.variable} ${editorial.variable} ${bangla.variable} h-full antialiased`}>
      <body className="min-h-full text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
