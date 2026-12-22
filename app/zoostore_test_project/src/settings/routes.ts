import {BROWSER_ROUTING, REGISTER_ROUTES, ROUTE_COLLECTION, setBrowserRoutingMode} from "qusi/libs/elements/rootElements/appRoute";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";

export const START_ROUTES_REGISTRATION = () => true;

export enum ROUTE_COMMAND {
    CATALOG = "CATALOG",
}

const main = new ROUTE_COLLECTION(ROUTE_COMMAND.CATALOG, "/", Catalog_page);

REGISTER_ROUTES(
    ROUTE_COMMAND.CATALOG,
    main.getRoutes()
);

setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
