import {ICartTxt} from "./types";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";

export const cartTxt: ICartTxt = {
    cartTitle: {
        [LOCATION.EN]: "Shopping Cart",
        [LOCATION.UA]: "Кошик",
        [LOCATION.RU]: "Корзина"
    },
    cartEmpty: {
        [LOCATION.EN]: "Your cart is empty",
        [LOCATION.UA]: "Ваш кошик порожній",
        [LOCATION.RU]: "Ваша корзина пуста"
    },
    totalLabel: {
        [LOCATION.EN]: "Total: ",
        [LOCATION.UA]: "Разом: ",
        [LOCATION.RU]: "Итого: "
    },
    checkout: {
        [LOCATION.EN]: "Checkout",
        [LOCATION.UA]: "Оформити замовлення",
        [LOCATION.RU]: "Оформить заказ"
    },
    continueShopping: {
        [LOCATION.EN]: "Continue Shopping",
        [LOCATION.UA]: "Продовжити покупки",
        [LOCATION.RU]: "Продолжить покупки"
    },
    orderConfirmed: {
        [LOCATION.EN]: "Order placed successfully!",
        [LOCATION.UA]: "Замовлення оформлено!",
        [LOCATION.RU]: "Заказ успешно оформлен!"
    },
    orderIdLabel: {
        [LOCATION.EN]: "Order ID: ",
        [LOCATION.UA]: "Номер замовлення: ",
        [LOCATION.RU]: "Номер заказа: "
    },
    remove: {
        [LOCATION.EN]: "Remove",
        [LOCATION.UA]: "Видалити",
        [LOCATION.RU]: "Удалить"
    }
};