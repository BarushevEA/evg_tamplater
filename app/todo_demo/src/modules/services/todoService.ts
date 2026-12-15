import {Observable} from "../../../../../libs/Observables";
import {ITask} from "../env/types";

export const taskList$ = new Observable<ITask[]>([]);

class TodoService {
    private tasks: ITask[] = [];

    update(tasks: ITask[]): void {
        this.tasks = tasks;
        taskList$.next([...this.tasks]);
    }

    getTasks(): ITask[] {
        return this.tasks;
    }

    add(name: string): void {
        const trimmed = name.trim();
        if (!trimmed) return;

        this.tasks = [...this.tasks, {
            id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            name: trimmed,
            isDone: false,
            isFavorite: false,
        }];
        taskList$.next([...this.tasks]);
    }

    toggleDone(id: string): void {
        this.tasks = this.tasks.map(task => {
            if (task.id !== id) return task;
            return {id: task.id, name: task.name, isDone: !task.isDone, isFavorite: task.isFavorite};
        });
        taskList$.next([...this.tasks]);
    }

    toggleFavorite(id: string): void {
        this.tasks = this.tasks.map(task => {
            if (task.id !== id) return task;
            return {id: task.id, name: task.name, isDone: task.isDone, isFavorite: !task.isFavorite};
        });
        taskList$.next([...this.tasks]);
    }

    remove(id: string): void {
        this.tasks = this.tasks.filter(task => task.id !== id);
        taskList$.next([...this.tasks]);
    }
}

export const TODO_SERVICE = new TodoService();