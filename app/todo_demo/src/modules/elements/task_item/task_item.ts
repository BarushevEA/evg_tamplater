import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ITask} from "../../env/types";
import {taskList$, TODO_SERVICE} from "../../services/todoService";

export class Task_item implements OnInit, OnCreate, OnDestroy {
    name: string;
    id: string;
    taskName: string;
    isDone: boolean;
    isFavorite: boolean;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.id = "";
        this.taskName = "";
        this.isDone = false;
        this.isFavorite = false;
    }

    onCreate(): void {
        this.root.onMessage$<ITask>().subscribe((data: ITask) => {
            this.applyTask(data);
        });

        this.root.collect(
            taskList$.subscribe(() => {
                this.syncFromService();
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    toggleDone(): void {
        TODO_SERVICE.toggleDone(this.id);
    }

    toggleFavorite(): void {
        TODO_SERVICE.toggleFavorite(this.id);
    }

    remove(): void {
        TODO_SERVICE.remove(this.id);
    }

    private applyTask(task: ITask): void {
        this.id = task.id;
        this.taskName = task.name;
        this.isDone = task.isDone;
        this.isFavorite = task.isFavorite;
        this.root.detectChanges();
    }

    private syncFromService(): void {
        const task = TODO_SERVICE.getTasks().find(item => item.id === this.id);
        if (task) {
            this.taskName = task.name;
            this.isDone = task.isDone;
            this.isFavorite = task.isFavorite;
            this.root.detectChanges();
        }
    }
}