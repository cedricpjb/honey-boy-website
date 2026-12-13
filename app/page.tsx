import { Bagel_Fat_One } from "next/font/google";
import business from "@/content/business.json";
import { orderingEnabled } from "@/lib/ordering";

const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"] });

export default function Home() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center"
    >
      <h1
        translate="no"
        className={`${display.className} max-w-[9ch] text-[clamp(2rem,13vw,9rem)] leading-[0.95] text-balance text-(--red) uppercase`}
      >
        {business.name}
      </h1>
      {!orderingEnabled && (
        <p>Online ordering is paused. Please order at the counter.</p>
      )}
    </main>
  );
}
