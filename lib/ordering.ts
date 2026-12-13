import business from "../content/business.json";
import { isLive } from "./site-mode";

export const squareEnvironment =
  isLive && process.env.SQUARE_ENVIRONMENT === "production"
    ? "production"
    : "sandbox";

export const orderingEnabled =
  business.ordering.enabled && process.env.ORDERING_ENABLED !== "false";
