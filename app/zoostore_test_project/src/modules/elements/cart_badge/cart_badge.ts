import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {CART_SERVICE, cartItems$} from "../../services/cartService";

export class Cart_badge implements OnInit, OnCreate, OnDestroy {
    name: string;
    hasCount: boolean;
    countLabel: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.updateCount();
    }

    onCreate(): void {
        this.root.collect(
            cartItems$.subscribe(() => {
                this.updateCount();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    goToCart(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.CART);
    }

    private updateCount(): void {
        const count = CART_SERVICE.getCount();
        this.hasCount = count > 0;
        this.countLabel = String(count);
    }
}