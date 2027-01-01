import {CSM_CSM_RATING} from "../../../../custom_elements/csm_rating/distribution/settings/modules";
import {Category_tab} from "../modules/elements/category_tab/category_tab";
import {Product_card} from "../modules/elements/product_card/product_card";
import {Product_detail} from "../modules/elements/product_detail/product_detail";
import {Catalog_page} from "../modules/elements/catalog_page/catalog_page";
import {Search_page} from "../modules/elements/search_page/search_page";
import {Cart_page} from "../modules/elements/cart_page/cart_page";
import {Cart_item} from "../modules/elements/cart_item/cart_item";
import {Cart_badge} from "../modules/elements/cart_badge/cart_badge";
import {Account_page} from "../modules/elements/account_page/account_page";
import {Profile_page} from "../modules/elements/profile_page/profile_page";
import {Orders_page} from "../modules/elements/orders_page/orders_page";
import {Settings_page} from "../modules/elements/settings_page/settings_page";
import {Lang_switcher} from "../modules/elements/lang_switcher/lang_switcher";
import {Timers_demo} from "../modules/elements/timers_demo/timers_demo";
import {Add_confirmation} from "../modules/elements/add_confirmation/add_confirmation";
import {getOption, REG_OPTIONS} from "qusi/libs/elements/registrator/registrator";
import {AppRoot} from "../modules/elements/appRoot";
import {Header} from "../modules/elements/header/header";
import {Header_search} from "../modules/elements/header_search/header_search";
import {Header_search_result} from "../modules/elements/header_search_result/header_search_result";
import {APP_TAG_NAME} from "qusi/libs/elements/rootElements/managers/APP_TAG_NAME";
import "./routes";
import "./subRoutes";

export const MODULES: REG_OPTIONS = [
    ...CSM_CSM_RATING,
    getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
    getOption(Header, "app-header", "APP_EXAMPLE_____MARKER_HEADER"),
    getOption(Header_search, "app-header_search", "APP_EXAMPLE_____MARKER_HEADER_SEARCH"),
    getOption(Header_search_result, "app-header_search_result", "APP_EXAMPLE_____MARKER_HEADER_SEARCH_RESULT"),
    getOption(Catalog_page, "app-catalog_page", "APP_EXAMPLE_____MARKER_CATALOG_PAGE"),
    getOption(Search_page, "app-search_page", "APP_EXAMPLE_____MARKER_SEARCH_PAGE"),
    getOption(Product_card, "app-product_card", "APP_EXAMPLE_____MARKER_PRODUCT_CARD"),
    getOption(Product_detail, "app-product_detail", "APP_EXAMPLE_____MARKER_PRODUCT_DETAIL"),
    getOption(Category_tab, "app-category_tab", "APP_EXAMPLE_____MARKER_CATEGORY_TAB"),
    getOption(Cart_page, "app-cart_page", "APP_EXAMPLE_____MARKER_CART_PAGE"),
    getOption(Cart_item, "app-cart_item", "APP_EXAMPLE_____MARKER_CART_ITEM"),
    getOption(Cart_badge, "app-cart_badge", "APP_EXAMPLE_____MARKER_CART_BADGE"),
    getOption(Account_page, "app-account_page", "APP_EXAMPLE_____MARKER_ACCOUNT_PAGE"),
    getOption(Profile_page, "app-profile_page", "APP_EXAMPLE_____MARKER_PROFILE_PAGE"),
    getOption(Orders_page, "app-orders_page", "APP_EXAMPLE_____MARKER_ORDERS_PAGE"),
    getOption(Settings_page, "app-settings_page", "APP_EXAMPLE_____MARKER_SETTINGS_PAGE"),
    getOption(Lang_switcher, "app-lang_switcher", "APP_EXAMPLE_____MARKER_LANG_SWITCHER"),
    getOption(Timers_demo, "app-timers_demo", "APP_EXAMPLE_____MARKER_TIMERS_DEMO"),
    getOption(Add_confirmation, "app-add_confirmation", "APP_EXAMPLE_____MARKER_ADD_CONFIRMATION"),
];
