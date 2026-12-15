import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ROUTE} from "../../../../../../libs/elements/rootElements/appRoute";

export class Header implements OnInit, OnCreate, OnDestroy {
    name: string;
    title: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.title = "Todo Demo";
    }

    onCreate(): void {
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    showTasks(): void {
        ROUTE().SHOW_PAGE("TASKS");
    }

    showAbout(): void {
        ROUTE().SHOW_PAGE("ABOUT");
    }
}