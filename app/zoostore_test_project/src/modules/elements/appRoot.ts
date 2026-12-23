import {OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";

export class AppRoot implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onMessage(message: any): void {
        console.log(this.root.tagName, "message:", message);
    }

    onCreate(): void {
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    showCatalog(): void {
        ROUTE().SHOW_PAGE("CATALOG");
    }

    showCart(): void {
        ROUTE().SHOW_PAGE("CART");
    }

    showAccount(): void {
        ROUTE().SHOW_PAGE("ACCOUNT");
    }

    showTimers(): void {
        ROUTE().SHOW_PAGE("TIMERS");
    }
}
