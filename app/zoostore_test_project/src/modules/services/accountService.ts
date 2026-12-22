import {Observable} from "evg_observable";
import {IUser} from "../env/types";
import {USERS} from "../env/mockData";

export const currentUser$ = new Observable<IUser | null>(null);

class AccountService {
    private users: IUser[] = USERS;
    private currentUser: IUser | null = null;

    getUsers(): IUser[] {
        return this.users;
    }

    getCurrentUser(): IUser | null {
        return this.currentUser;
    }

    login(userId: string): boolean {
        const user = this.getUserById(userId);
        if (user) {
            this.currentUser = user;
            currentUser$.next(this.currentUser);
            return true;
        }
        return false;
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