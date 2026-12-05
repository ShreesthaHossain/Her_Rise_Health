import type { Metadata, Viewport } from "next";
import { Fraunces, Hind_Siliguri, Plus_Jakarta_Sans, Sora } from "next/font/google";
import { CornerDoodles } from "@/components/brand";
import { Providers } from "@/components/providers";
import "./globals.css";

const display = Sora({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
});

const editorial = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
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
  icons: {
    icon: [{ url: "/brand/herrise-mark.png", type: "image/png" }],
    apple: [{ url: "/brand/herrise-mark.png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="bn"
      translate="no"
      className={`${display.variable} ${body.variable} ${editorial.variable} ${bangla.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="relative min-h-full text-ink" suppressHydrationWarning>
        <CornerDoodles />
        <div className="relative z-10 isolate">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
