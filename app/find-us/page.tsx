import { Preview } from "@/components/preview";
import { Door } from "@/components/doodles";
import business from "@/content/business.json";
import { existsSync } from "node:fs";
import route from "@/content/find-us.json";

export default function FindUs() {
  const { street, city, region, postalCode, inside } = business.address;
  return (
    <Preview title="Find us">
      {existsSync("public/video/find-us-full.mp4") ? (
        <>
          {route.confirm && <p>Placeholder directions</p>}
          <video
            controls
            muted
            playsInline
            preload="none"
            poster="/video/find-us-poster.jpg"
            className="max-h-[55svh]"
            width="720"
            height="1280"
            aria-label="Walk to the Honey Boy counter"
          >
            <source src="/video/find-us-full.mp4" type="video/mp4" />
            <track
              default
              kind="captions"
              srcLang="en"
              label="English"
              src="/video/find-us.vtt"
            />
          </video>
        </>
      ) : (
        <Door />
      )}
      <p>
        Inside {inside}
        <br />
        {street}
        <br />
        {city}, {region} {postalCode}
      </p>
    </Preview>
  );
}
