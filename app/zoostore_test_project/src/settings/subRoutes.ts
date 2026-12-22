import {APP_SUB_ROUTE, REGISTER_SUB_ROUTES} from "qusi/libs/elements/rootElements/appSubRoute";
import {E_SUB_ROUTE, SUB_ROUTE_PAGE} from "./subRoutesEnums";
import {Profile_page} from "../modules/elements/profile_page/profile_page";
import {Orders_page} from "../modules/elements/orders_page/orders_page";
import {Settings_page} from "../modules/elements/settings_page/settings_page";

export const START_SUB_ROUTES_REGISTRATION = () => true;

const accountPages = new APP_SUB_ROUTE(E_SUB_ROUTE.ACCOUNT_PAGES, SUB_ROUTE_PAGE.Profile);
accountPages
    .addPage(SUB_ROUTE_PAGE.Profile, Profile_page)
    .addPage(SUB_ROUTE_PAGE.Orders, Orders_page)
    .addPage(SUB_ROUTE_PAGE.Settings, Settings_page);

REGISTER_SUB_ROUTES(accountPages);

// <qsi-subroute name="account_pages"></qsi-subroute>
