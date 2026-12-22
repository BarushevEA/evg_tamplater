import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";

export class Orders_page implements OnInit, OnCreate, OnDestroy {
    name: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onCreate(): void {
    }

    onInit(): void {
        console.log("Orders_page initialized");
    }

    onDestroy(): void {
    }
}