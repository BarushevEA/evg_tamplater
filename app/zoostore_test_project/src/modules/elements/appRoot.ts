import {OnDestroy, OnMessage, RootBehavior} from "qusi/libs/env/types";

export class AppRoot implements OnDestroy, OnMessage {
    name: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onMessage(message: any): void {
        console.log(this.root.tagName, "message:", message);
    }

    onDestroy(): void {
    }
}
