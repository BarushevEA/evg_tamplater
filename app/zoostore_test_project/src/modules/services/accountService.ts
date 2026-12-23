import {Observable} from "evg_observable";
import {IUser} from "../env/types";
import {USERS} from "../env/mockData";

export const currentUser$ = new Observable<IUser | null>(null);

class AccountService {
    private users: IUser[] = [...USERS];
    private currentUser: IUser | null = null;

    getUsers(): IUser[] {
        return this.users;
    }

    getCurrentUser(): IUser | null {
        return this.currentUser;
    }

    login(username: string, password: string): IUser | null {
        const user = this.users.find(u => u.username === username && u.password === password);
        if (!user) return null;
        this.currentUser = user;
        currentUser$.next(this.currentUser);
        return this.currentUser;
    }

    register(user: IUser): IUser | null {
        const duplicate = this.users.some(u =>
            u.id === user.id
            || u.username.toLowerCase() === user.username.toLowerCase()
            || u.email.toLowerCase() === user.email.toLowerCase()
        );
        if (duplicate) return null;
        const registered: IUser = {...user};
        this.users = [...this.users, registered];
        this.currentUser = registered;
        currentUser$.next(this.currentUser);
        return this.currentUser;
    }

    logout(): void {
        this.currentUser = null;
        currentUser$.next(null);
    }

    getUserById(id: string): IUser | undefined {
        return this.users.find(u => u.id === id);
    }
}

export const ACCOUNT_SERVICE = new AccountService();