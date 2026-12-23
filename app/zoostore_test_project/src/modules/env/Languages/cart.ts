import {ICartTxt} from "./types";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";

export const cartTxt: ICartTxt = {
    cartTitle: {
        [LOCATION.EN]: "Shopping Cart",
        [LOCATION.UA]: "Кошик"
    },
    cartEmpty: {
        [LOCATION.EN]: "Your cart is empty",
        [LOCATION.UA]: "Ваш кошик порожній"
    },
    totalLabel: {
        [LOCATION.EN]: "Total: ",
        [LOCATION.UA]: "Разом: "
    },
    checkout: {
        [LOCATION.EN]: "Checkout",
        [LOCATION.UA]: "Оформити замовлення"
    },
    continueShopping: {
        [LOCATION.EN]: "Continue Shopping",
        [LOCATION.UA]: "Продовжити покупки"
    },
    orderConfirmed: {
        [LOCATION.EN]: "Order placed successfully!",
        [LOCATION.UA]: "Замовлення оформлено!"
    },
    orderIdLabel: {
        [LOCATION.EN]: "Order ID: ",
        [LOCATION.UA]: "Номер замовлення: "
    },
    remove: {
        [LOCATION.EN]: "Remove",
        [LOCATION.UA]: "Видалити"
    }
};