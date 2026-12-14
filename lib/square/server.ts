import "server-only";
import { SquareClient, SquareEnvironment } from "square";
import { squareEnvironment } from "../ordering";

export function squareClient() {
  const token = process.env.SQUARE_ACCESS_TOKEN;
  const locationId = process.env.SQUARE_LOCATION_ID;
  if (squareEnvironment !== "sandbox" || !token || !locationId) {
    throw new Error("Sandbox checkout unavailable");
  }
  return {
    locationId,
    client: new SquareClient({
      token,
      environment: SquareEnvironment.Sandbox,
      timeoutInSeconds: 10,
      maxRetries: 1,
    }),
  };
}

// Neither redirects nor signature verification may trust the incoming Host.
export function siteOrigin() {
  const value =
    process.env.SITE_URL ||
    (process.env.VERCEL_URL && "https://" + process.env.VERCEL_URL);
  if (!value) throw new Error("Missing site origin");
  const url = new URL(value);
  if (
    url.protocol !== "https:" &&
    !(url.protocol === "http:" && url.hostname === "localhost")
  ) {
    throw new Error("Invalid site origin");
  }
  return url.origin;
}
