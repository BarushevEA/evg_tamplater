import {BROWSER_ROUTING, mergeRouteCollections, REGISTER_ROUTES, ROUTE_COLLECTION, setBrowserRoutingMode} from "qusi/libs/elements/rootElements/appRoute";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {Cart_page} from "../modules/elements/cart_page/cart_page";
import {Account_page} from "../modules/elements/account_page/account_page";
import {Timers_demo} from "../modules/elements/timers_demo/timers_demo";
import {Product_detail} from "../modules/elements/product_detail/product_detail";

export const START_ROUTES_REGISTRATION = () => true;

export enum ROUTE_COMMAND {
    CATALOG = "CATALOG",
    CART = "CART",
    ACCOUNT = "ACCOUNT",
    TIMERS = "TIMERS",
    PRODUCT = "PRODUCT",
}

const main = new ROUTE_COLLECTION(ROUTE_COMMAND.CATALOG, "/", Catalog_page);
const cart = new ROUTE_COLLECTION(ROUTE_COMMAND.CART, "/cart", Cart_page);
const account = new ROUTE_COLLECTION(ROUTE_COMMAND.ACCOUNT, "/account", Account_page);
const timers = new ROUTE_COLLECTION(ROUTE_COMMAND.TIMERS, "/timers", Timers_demo);
const product = new ROUTE_COLLECTION(ROUTE_COMMAND.PRODUCT, "/product", Product_detail);

REGISTER_ROUTES(
    ROUTE_COMMAND.CATALOG,
    mergeRouteCollections(main, cart, account, timers, product)
);

setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);
