import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../libs/env/types";
import {TODO_SERVICE} from "../services/todoService";
import {MOCK_TASKS} from "../env/mockData";

export class AppRoot implements OnInit, OnCreate, OnDestroy {
    name: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        TODO_SERVICE.update(MOCK_TASKS);
    }

    onCreate(): void {
    }

    onInit(): void {
    }

    onDestroy(): void {
    }
}