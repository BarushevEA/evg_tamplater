import {IChildChannel, OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ICartItem} from "../../env/types";
import {CART_SERVICE, cartItems$} from "../../services/cartService";

export class Cart_page implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;
    items: ICartItem[];
    totalLabel!: string;
    isEmpty!: boolean;
    itemChannel: IChildChannel;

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
    }

    onInit(): void {
        setTimeout(() => {
            const items = CART_SERVICE.getItems();
            for (const item of items) {
                this.itemChannel?.sendMessage(item);
            }
        }, 500);
    }

    onDestroy(): void {
    }

    checkout(): void {
        CART_SERVICE.clear();
    }

    continueShopping(): void {
        ROUTE().SHOW_PAGE("CATALOG");
    }

    onMessage(message: any): void {
        console.log("CART_PAGE received message from child:", message);
    }

    private updateState(): void {
        this.totalLabel = CART_SERVICE.getTotal() + "₽";
        this.isEmpty = this.items.length === 0;
    }
}