import {getOption, REG_OPTIONS} from "../../../../libs/elements/registrator/registrator";
import {AppRoot} from "../modules/elements/appRoot";
import {APP_TAG_NAME} from "../../../../libs/elements/rootElements/managers/APP_TAG_NAME";
import {START_ROUTES_REGISTRATION} from "./routes";
import {START_SUB_ROUTES_REGISTRATION} from "./subRoutes";
import {Header} from "../modules/elements/header/header";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {Brand_tab} from "../modules/elements/brand_tab/brand_tab";
import {Product_card} from "../modules/elements/product_card/product_card";
import {Cart_page} from "../modules/elements/cart_page/cart_page";
import {Cart_item} from "../modules/elements/cart_item/cart_item";

export const MODULES: REG_OPTIONS = [
    getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
    getOption(Header, "app-header", "APP_EXAMPLE_____MARKER_HEADER"),
    getOption(Catalog_page, "app-catalog_page", "APP_EXAMPLE_____MARKER_CATALOG_PAGE"),
    getOption(Brand_tab, "app-brand_tab", "APP_EXAMPLE_____MARKER_BRAND_TAB"),
    getOption(Product_card, "app-product_card", "APP_EXAMPLE_____MARKER_PRODUCT_CARD"),
    getOption(Cart_page, "app-cart_page", "APP_EXAMPLE_____MARKER_CART_PAGE"),
    getOption(Cart_item, "app-cart_item", "APP_EXAMPLE_____MARKER_CART_ITEM"),
];

START_ROUTES_REGISTRATION();
START_SUB_ROUTES_REGISTRATION();