import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ITask} from "../../env/types";
import {taskList$, TODO_SERVICE} from "../../services/todoService";

export class Tasks_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    tasks: ITask[];
    stats!: string;
    inputField!: HTMLInputElement;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.tasks = TODO_SERVICE.getTasks();
        this.updateStats();
    }

    onCreate(): void {
        this.root.collect(
            taskList$.subscribe(() => {
                this.tasks = TODO_SERVICE.getTasks();
                this.updateStats();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    addClick(): void {
        const value = this.inputField ? this.inputField.value : "";
        TODO_SERVICE.add(value);
        if (this.inputField) this.inputField.value = "";
    }

    isEmpty(): boolean {
        return this.tasks.length === 0;
    }

    private updateStats(): void {
        const done = this.tasks.filter(task => task.isDone).length;
        this.stats = `Total: ${this.tasks.length}  |  Done: ${done}`;
    }
}