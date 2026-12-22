import {BROWSER_ROUTING, mergeRouteCollections, REGISTER_ROUTES, ROUTE_COLLECTION, setBrowserRoutingMode} from "qusi/libs/elements/rootElements/appRoute";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {Cart_page} from "../modules/elements/cart_page/cart_page";

export const START_ROUTES_REGISTRATION = () => true;

export enum ROUTE_COMMAND {
    CATALOG = "CATALOG",
    CART = "CART",
}

const main = new ROUTE_COLLECTION(ROUTE_COMMAND.CATALOG, "/", Catalog_page);
const cart = new ROUTE_COLLECTION(ROUTE_COMMAND.CART, "/cart", Cart_page);

REGISTER_ROUTES(
    ROUTE_COMMAND.CATALOG,
    mergeRouteCollections(main, cart)
);

setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
