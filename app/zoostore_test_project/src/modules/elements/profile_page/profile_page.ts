import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";

export class Profile_page implements OnInit, OnCreate, OnDestroy {
    name: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onCreate(): void {
    }

    onInit(): void {
        console.log("Profile_page initialized");
    }

    onDestroy(): void {
    }
}