import { Preview } from "@/components/preview";
import { Door } from "@/components/doodles";
import business from "@/content/business.json";

export default function FindUs() {
  const { street, city, region, postalCode, inside } = business.address;
  return (
    <Preview title="Find us">
      <Door />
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
