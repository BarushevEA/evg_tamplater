import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ROUTE} from "../../../../../../libs/elements/rootElements/appRoute";
import {ICartItem} from "../../env/types";
import {formatPrice} from "../../env/visuals";
import {CART_SERVICE, cartItems$} from "../../services/cartService";

export class Cart_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    items: ICartItem[];
    totalLabel!: string;
    isEmpty!: boolean;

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
    }

    onDestroy(): void {
    }

    checkout(): void {
        CART_SERVICE.clear();
    }

    continueShopping(): void {
        ROUTE().SHOW_PAGE("CATALOG");
    }

    private updateState(): void {
        this.totalLabel = formatPrice(CART_SERVICE.getTotal());
        this.isEmpty = this.items.length === 0;
    }
}