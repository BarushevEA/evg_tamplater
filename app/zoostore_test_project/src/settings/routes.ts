import {BROWSER_ROUTING, mergeRouteCollections, REGISTER_ROUTES, ROUTE_COLLECTION, setBrowserRoutingMode} from "qusi/libs/elements/rootElements/appRoute";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {Cart_page} from "../modules/elements/cart_page/cart_page";
import {Account_page} from "../modules/elements/account_page/account_page";

export const START_ROUTES_REGISTRATION = () => true;

export enum ROUTE_COMMAND {
    CATALOG = "CATALOG",
    CART = "CART",
    ACCOUNT = "ACCOUNT",
}

const main = new ROUTE_COLLECTION(ROUTE_COMMAND.CATALOG, "/", Catalog_page);
const cart = new ROUTE_COLLECTION(ROUTE_COMMAND.CART, "/cart", Cart_page);
const account = new ROUTE_COLLECTION(ROUTE_COMMAND.ACCOUNT, "/account", Account_page);

REGISTER_ROUTES(
    ROUTE_COMMAND.CATALOG,
    mergeRouteCollections(main, cart, account)
);

setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
