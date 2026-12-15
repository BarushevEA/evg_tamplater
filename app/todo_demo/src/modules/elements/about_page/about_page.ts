import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";

export class About_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    title: string;
    text: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.title = "About this demo";
        this.text = "This Todo app is built with the Qusi framework. It demonstrates routing (qsi-route), dynamic lists (qsi-for), conditional rendering (qsi-if), class binding (qsi-cls), text binding (qsi-bind), event handling (qsi-click), element injection (qsi-inject_to), and reactive state (Observable).";
    }

    onCreate(): void {
    }

    onInit(): void {
    }

    onDestroy(): void {
    }
}