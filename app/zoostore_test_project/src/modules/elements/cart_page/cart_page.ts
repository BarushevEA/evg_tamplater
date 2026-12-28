import {IChildChannel, OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {ICartItem} from "../../env/types";
import {CART_SERVICE, cartItems$} from "../../services/cartService";
import {ORDERS_SERVICE} from "../../services/ordersService";
import {ACCOUNT_SERVICE} from "../../services/accountService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {cartTxt} from "../../env/Languages";

export class Cart_page implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;
    items: ICartItem[];
    totalLabel!: string;
    isEmpty!: boolean;
    itemChannel: IChildChannel;
    txtCartTitle: string = "";
    txtCartEmpty: string = "";
    txtTotalLabel: string = "";
    txtCheckout: string = "";
    txtContinueShopping: string = "";
    txtOrderConfirmed: string = "";
    txtOrderIdLabel: string = "";
    showConfirmation: boolean = false;
    showEmptyMessage: boolean = true;
    confirmationOrderId: string = "";
    confirmationTotalLabel: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.items = CART_SERVICE.getItems();
        this.updateState();
    }

    onCreate(): void {
        this.root.collect(
            cartItems$.subscribe(() => {
                this.items = CART_SERVICE.getItems();
                this.updateState();
                this.root.detectChanges();
            })
        );
        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
        setTimeout(() => {
            const items = CART_SERVICE.getItems();
            for (const item of items) {
                this.itemChannel?.sendMessage(item);
            }
        }, 500);
    }

    refreshTexts(): void {
        this.txtCartTitle = LOCALIZATION_SERVICE.getText(cartTxt.cartTitle);
        this.txtCartEmpty = LOCALIZATION_SERVICE.getText(cartTxt.cartEmpty);
        this.txtTotalLabel = LOCALIZATION_SERVICE.getText(cartTxt.totalLabel);
        this.txtCheckout = LOCALIZATION_SERVICE.getText(cartTxt.checkout);
        this.txtContinueShopping = LOCALIZATION_SERVICE.getText(cartTxt.continueShopping);
        this.txtOrderConfirmed = LOCALIZATION_SERVICE.getText(cartTxt.orderConfirmed);
        this.txtOrderIdLabel = LOCALIZATION_SERVICE.getText(cartTxt.orderIdLabel);
    }

    onDestroy(): void {
    }

    checkout(): void {
        // Snapshot first: clear() below notifies cartItems$ subscribers,
        // which refresh this.items from the (now empty) cart.
        const items = CART_SERVICE.getItems().map(item => ({productId: item.productId, quantity: item.quantity}));
        if (items.length === 0) return;
        const total = CART_SERVICE.getTotal();
        const user = ACCOUNT_SERVICE.getCurrentUser();
        const order = ORDERS_SERVICE.createOrder(items, total, user?.id);
        CART_SERVICE.clear();
        // Set confirmation after clear() so its cartItems$ notification
        // cannot wipe it; updateState() then derives showEmptyMessage.
        this.confirmationOrderId = order.id;
        this.confirmationTotalLabel = order.total + "₽";
        this.showConfirmation = true;
        this.updateState();
        this.root.detectChanges();
    }

    continueShopping(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.CATALOG);
    }

    onMessage(message: any): void {
        console.log("CART_PAGE received message from child:", message);
    }

    private updateState(): void {
        this.totalLabel = CART_SERVICE.getTotal() + "₽";
        this.isEmpty = this.items.length === 0;
        // A fresh non-empty cart supersedes a previous order confirmation.
        if (this.items.length > 0) this.showConfirmation = false;
        // qsi-if supports a single field only, so derive the empty-state
        // visibility: hidden while an order confirmation is shown.
        this.showEmptyMessage = this.isEmpty && !this.showConfirmation;
    }
}