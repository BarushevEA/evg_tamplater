import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ROUTE} from "../../../../../../libs/elements/rootElements/appRoute";
import {CART_SERVICE, cartItems$} from "../../services/cartService";

export class Header implements OnInit, OnCreate, OnDestroy {
    name: string;
    title: string;
    cartCount: number;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.title = "Qusi Parfums";
        this.cartCount = CART_SERVICE.getCount();
    }

    onCreate(): void {
        this.root.collect(
            cartItems$.subscribe(() => {
                this.cartCount = CART_SERVICE.getCount();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    hasCart(): boolean {
        return this.cartCount > 0;
    }

    showCatalog(): void {
        ROUTE().SHOW_PAGE("CATALOG");
    }

    showCart(): void {
        ROUTE().SHOW_PAGE("CART");
    }
}