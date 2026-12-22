import {OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";

export class Rating implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;
    rating = 0;
    stars: number[] = [];

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onMessage(message: any): void {
        if (typeof message === "number") {
            this.rating = message;
            this.root.detectChanges();
        } else {
            console.log(this.root.tagName, "message:", message);
        }
    }

    onCreate(): void {
        this.stars = [1, 2, 3, 4, 5];
        this.root.detectChanges();
    }

    onInit(): void {
        this.stars = [1, 2, 3, 4, 5];
        this.root.detectChanges();
    }

    onDestroy(): void {
    }

    getStarClass(star: number): string {
        return star <= this.rating ? "star_filled" : "star_empty";
    }
}