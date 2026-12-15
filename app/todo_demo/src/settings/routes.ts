import {
    BROWSER_ROUTING,
    REGISTER_ROUTES,
    ROUTE_COLLECTION,
    setBrowserRoutingMode
} from "../../../../libs/elements/rootElements/appRoute";
import {Tasks_page} from "../modules/elements/tasks_page/tasks_page";
import {About_page} from "../modules/elements/about_page/about_page";

export const START_ROUTES_REGISTRATION = () => true;

const main = new ROUTE_COLLECTION("TASKS", "/", Tasks_page);
main.add("ABOUT", "about", About_page);

REGISTER_ROUTES("TASKS", main.getRoutes());

setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);