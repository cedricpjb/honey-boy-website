import type { Metadata } from "next";
import { Bowlby_One, Shrikhand } from "next/font/google";
import business from "@/content/business.json";
import menu from "@/content/menu.json";
import { Guide } from "./guide";
import "./styleguide.css";

const shrikhand = Shrikhand({
  weight: "400",
  subsets: ["latin"],
  preload: false,
  variable: "--shrikhand",
});
const bowlby = Bowlby_One({
  weight: "400",
  subsets: ["latin"],
  preload: false,
  variable: "--bowlby",
});

export const metadata: Metadata = {
  title: `Styleguide · ${business.name}`,
  description: "Preview the site’s type, colors and controls.",
  robots: { index: false, follow: false },
};

export default function Styleguide() {
  const examples =
    menu.categories.find(({ id }) => id === "whole-pies")?.items ?? [];
  const soldOut = menu.categories
    .find(({ id }) => id === "slices")
    ?.items.find((item) => "soldOut" in item && item.soldOut);
  return (
    <main
      id="main"
      tabIndex={-1}
      className={`${shrikhand.variable} ${bowlby.variable}`}
    >
      <Guide
        items={[...examples.slice(0, 2), ...(soldOut ? [soldOut] : [])].map(
          (item) => ({
            name: item.name,
            price: item.price,
            priceFrom: "priceFrom" in item && item.priceFrom,
            description: item.description,
            soldOut: "soldOut" in item && item.soldOut,
          }),
        )}
      />
    </main>
  );
}
