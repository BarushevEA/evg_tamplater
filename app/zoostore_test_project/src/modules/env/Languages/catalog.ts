import {ICatalogTxt} from "./types";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";

export const catalogTxt: ICatalogTxt = {
    filterLabel: {
        [LOCATION.EN]: "Category: ",
        [LOCATION.UA]: "Категорія: "
    },
    searchPlaceholder: {
        [LOCATION.EN]: "Search products...",
        [LOCATION.UA]: "Пошук товарів..."
    },
    allProducts: {
        [LOCATION.EN]: "All Products",
        [LOCATION.UA]: "Усі товари"
    },
    addToCart: {
        [LOCATION.EN]: "Add to Cart",
        [LOCATION.UA]: "До кошика"
    },
    inStock: {
        [LOCATION.EN]: "In Stock",
        [LOCATION.UA]: "В наявності"
    },
    outOfStock: {
        [LOCATION.EN]: "Out of Stock",
        [LOCATION.UA]: "Немає в наявності"
    },
    back: {
        [LOCATION.EN]: "← Back to catalog",
        [LOCATION.UA]: "← Назад до каталогу"
    },
    productNotFound: {
        [LOCATION.EN]: "Product not found",
        [LOCATION.UA]: "Товар не знайдено"
    },
    categoryLabel: {
        [LOCATION.EN]: "Category:",
        [LOCATION.UA]: "Категорія:"
    }
};