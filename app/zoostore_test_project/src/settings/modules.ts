import {Category_tab} from "../modules/elements/category_tab/category_tab";
import {Product_card} from "../modules/elements/product_card/product_card";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {getOption, REG_OPTIONS} from "qusi/libs/elements/registrator/registrator";
import {AppRoot} from "../modules/elements/appRoot";
import {APP_TAG_NAME} from "qusi/libs/elements/rootElements/managers/APP_TAG_NAME";
import {START_ROUTES_REGISTRATION} from "./routes";
import {START_SUB_ROUTES_REGISTRATION} from "./subRoutes";

export const MODULES: REG_OPTIONS = [
    getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
    getOption(Catalog_page, "app-catalog_page", "APP_EXAMPLE_____MARKER_CATALOG_PAGE"),
    getOption(Product_card, "app-product_card", "APP_EXAMPLE_____MARKER_PRODUCT_CARD"),
    getOption(Category_tab, "app-category_tab", "APP_EXAMPLE_____MARKER_CATEGORY_TAB"),
];

START_ROUTES_REGISTRATION();
START_SUB_ROUTES_REGISTRATION();
