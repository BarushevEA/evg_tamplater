import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../libs/env/types";

export class AppRoot implements OnInit, OnCreate, OnDestroy {
    name: string;
    title: string;
    count: number;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.title = "Counter";
        this.count = 0;
    }

    onCreate(): void {
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    increment(): void {
        this.count++;
        this.root.detectChanges();
    }

    decrement(): void {
        this.count--;
        this.root.detectChanges();
    }

    reset(): void {
        this.count = 0;
        this.root.detectChanges();
    }

    isEven(): boolean {
        return this.count % 2 === 0;
    }

    isZero(): boolean {
        return this.count === 0;
    }
}
