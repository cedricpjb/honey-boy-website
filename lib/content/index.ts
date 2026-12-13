import business from "../../content/business.json";
import findUs from "../../content/find-us.json";
import hours from "../../content/hours.json";
import menu from "../../content/menu.json";
import squad from "../../content/squad.json";
import { schemas } from "./schemas";

export * from "./schemas";

export const loadBusiness = () => schemas.business.parse(business);
export const loadFindUs = () => schemas["find-us"].parse(findUs);
export const loadHours = () => schemas.hours.parse(hours);
export const loadMenu = () => schemas.menu.parse(menu);
export const loadSquad = () => schemas.squad.parse(squad);
