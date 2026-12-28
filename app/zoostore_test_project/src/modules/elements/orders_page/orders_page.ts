import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {IOrder, OrderStatus} from "../../env/types";
import {ILocalizedText} from "qusi/libs/elements/AppLocalization/types";
import {CATALOG_SERVICE} from "../../services/catalogService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {ORDERS_SERVICE, orders$} from "../../services/ordersService";
import {accountTxt} from "../../env/Languages";

export class Orders_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    orders: IOrder[];
    isEmpty: boolean;
    ordersText: string = "";
    txtOrdersTitle: string = "";
    txtOrdersSubtitle: string = "";
    txtOrdersEmpty: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        // Global store: show all orders (including guest ones), not filtered
        // by the current user — there is no per-user scoping on this page.
        this.orders = ORDERS_SERVICE.getOrders();
        this.updateOrders();
    }

    onCreate(): void {
        this.root.collect(
            orders$.subscribe(() => {
                this.orders = ORDERS_SERVICE.getOrders();
                this.updateOrders();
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
    }

    refreshTexts(): void {
        this.txtOrdersTitle = LOCALIZATION_SERVICE.getText(accountTxt.ordersTitle);
        this.txtOrdersSubtitle = LOCALIZATION_SERVICE.getText(accountTxt.ordersSubtitle);
        this.txtOrdersEmpty = LOCALIZATION_SERVICE.getText(accountTxt.ordersEmpty);
        this.updateOrders();
    }

    private statusText(status: OrderStatus): ILocalizedText {
        return {
            new: accountTxt.orderStatusNew,
            processing: accountTxt.orderStatusProcessing,
            shipped: accountTxt.orderStatusShipped,
            delivered: accountTxt.orderStatusDelivered,
            cancelled: accountTxt.orderStatusCancelled
        }[status];
    }

    onDestroy(): void {
    }

    private updateOrders(): void {
        this.isEmpty = this.orders.length === 0;
        this.ordersText = this.orders.map(order => {
            const header = `${order.id} · ${order.date.slice(0, 10)} · ${LOCALIZATION_SERVICE.getText(this.statusText(order.status)) || order.status} · ${order.total}₽`;
            const lines = order.items.map(item => {
                const product = CATALOG_SERVICE.getById(item.productId);
                const name = product ? product.name : item.productId;
                const price = product ? ` (${product.price}₽)` : "";
                return `  ${name} × ${item.quantity}${price}`;
            });
            return [header, ...lines].join("\n");
        }).join("\n\n");
    }
}