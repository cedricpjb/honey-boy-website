import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import business from "@/content/business.json";
import { isLive } from "@/lib/site-mode";
import "./globals.css";

const satoshi = localFont({
  src: "./fonts/Satoshi-Medium.woff2",
  weight: "500",
});

export const metadata: Metadata = {
  title: business.name,
  robots: { index: isLive, follow: isLive },
};

export const viewport: Viewport = { themeColor: "#fff6e6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${satoshi.className} flex min-h-dvh flex-col`}>
        <a
          href="#main"
          className="sr-only touch-manipulation hover:underline focus-visible:not-sr-only focus-visible:fixed focus-visible:m-2 focus-visible:bg-white focus-visible:p-3 focus-visible:ring-2 focus-visible:ring-(--ink) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--honey)"
        >
          Skip to content
        </a>
        {!isLive && (
          <header className="bg-(--honey) px-4 py-2 text-center text-sm text-balance">
            Concept preview by Cedric Piard-Jn Baptiste, not the official{" "}
            <span translate="no">{business.name}</span> site
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
