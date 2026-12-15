import {
    BROWSER_ROUTING,
    REGISTER_ROUTES,
    ROUTE_COLLECTION,
    setBrowserRoutingMode
} from "../../../../libs/elements/rootElements/appRoute";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {Cart_page} from "../modules/elements/cart_page/cart_page";

export const START_ROUTES_REGISTRATION = () => true;

const main = new ROUTE_COLLECTION("CATALOG", "/", Catalog_page);
main.add("CART", "cart", Cart_page);

REGISTER_ROUTES("CATALOG", main.getRoutes());

setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);