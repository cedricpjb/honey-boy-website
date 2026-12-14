import { PageViews } from "@/components/page-views";
import { origin } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One } from "next/font/google";
import localFont from "next/font/local";
import { loadBusiness } from "@/lib/content";
import { CartProvider } from "@/components/cart";
import { CartDrawer } from "@/components/cart-drawer";
import { orderingEnabled } from "@/lib/ordering";
import { isLive } from "@/lib/site-mode";
import { colors } from "@/lib/theme";
import { dur, ease } from "@/lib/motion";
import { SiteHeader, BottomBar, Footer } from "@/components/chrome";
import type { CSSProperties } from "react";
import "./globals.css";

const business = loadBusiness();
const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500" },
    { path: "./fonts/Satoshi-Bold.woff2", weight: "700" },
  ],
  variable: "--satoshi",
});
const bagel = Bagel_Fat_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--bagel",
});

export const metadata: Metadata = {
  metadataBase: origin,
  title: business.name,
  description: business.tagline,
  referrer: "no-referrer",
  robots: { index: isLive, follow: isLive },
};

export const viewport: Viewport = {
  themeColor: colors.paper,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        style={
          {
            "--fast": `${dur.fast}s`,
            "--base": `${dur.base}s`,
            "--ease-out": `cubic-bezier(${ease.out.join(",")})`,
          } as CSSProperties
        }
        className={`${satoshi.variable} ${bagel.variable} flex min-h-dvh flex-col`}
      >
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {!isLive && (
          <div className="concept" role="region" aria-label="Site preview">
            Concept preview by Cedric Piard-Jn Baptiste, not the official{" "}
            <span translate="no">{business.name}</span> site
          </div>
        )}
        <CartProvider ordering={orderingEnabled}>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            {children}
            <BottomBar />
          </div>
          <CartDrawer />
        </CartProvider>
        <Footer />
        {process.env.VERCEL === "1" && <PageViews />}
      </body>
    </html>
  );
}
