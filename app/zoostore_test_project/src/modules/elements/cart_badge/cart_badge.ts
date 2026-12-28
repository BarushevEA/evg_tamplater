import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE, ROUTE_COMMAND$} from "qusi/libs/elements/rootElements/appRoute";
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
        this.root.collect(
            ROUTE_COMMAND$.subscribe(command => {
                this.syncActive(command);
            })
        );
    }

    onInit(): void {
        this.syncActive(ROUTE_COMMAND$.getValue());
    }

    private syncActive(command: string): void {
        this.root.detectChanges();
        const element = this.root.querySelector(".cart_badge");
        if (!element) {
            return;
        }
        if (command === ROUTE_COMMAND.CART) {
            element.setAttribute("aria-current", "page");
        } else {
            element.removeAttribute("aria-current");
        }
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