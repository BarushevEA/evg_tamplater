import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {Observable} from "evg_observable";
import {ACCOUNT_SERVICE, currentUser$} from "../../services/accountService";
import {IUser} from "../../env/types";
import {SUB_ROUTE} from "qusi/libs/elements/rootElements/appSubRoute";
import {E_SUB_ROUTE, SUB_ROUTE_PAGE} from "../../../settings/subRoutesEnums";

export class Account_page implements OnInit, OnCreate, OnDestroy {
    name: string;

    // Form fields with Observable state for two-way binding
    loginUsername: string = "";
    loginPassword: string = "";
    regEmail: string = "";
    regPassword: string = "";
    regConfirmPassword: string = "";
    searchQuery: string = "";

    // UI state
    currentUser: IUser | null = null;
    isLoggedIn!: boolean;
    showLoginForm: boolean = true;
    showRegForm: boolean = false;
    statusMessage: string = "";

    // Observables for form validation
    loginError$: Observable<string> = new Observable<string>("");
    regError$: Observable<string> = new Observable<string>("");

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.currentUser = ACCOUNT_SERVICE.getCurrentUser();
        this.isLoggedIn = this.currentUser !== null;
    }

    onCreate(): void {
        // Subscribe to user changes
        this.root.collect(
            currentUser$.subscribe(user => {
                this.currentUser = user;
                this.isLoggedIn = user !== null;
                this.root.detectChanges();
            })
        );

        // Subscribe to login errors
        this.root.collect(
            this.loginError$.subscribe(error => {
                if (error) {
                    this.statusMessage = error;
                    setTimeout(() => {
                        this.statusMessage = "";
                        this.root.detectChanges();
                    }, 3000);
                }
            })
        );

        // Subscribe to registration errors
        this.root.collect(
            this.regError$.subscribe(error => {
                if (error) {
                    this.statusMessage = error;
                    setTimeout(() => {
                        this.statusMessage = "";
                        this.root.detectChanges();
                    }, 3000);
                }
            })
        );
    }

    onInit(): void {
        console.log("Account_page initialized, current user:", this.currentUser);
    }

    onDestroy(): void {
        // Cleanup if needed
    }

    // Login form handlers
    onLoginSubmit(): void {
        this.loginError$.next("");

        if (!this.loginUsername.trim()) {
            this.loginError$.next("Введите имя пользователя");
            return;
        }

        if (!this.loginPassword.trim()) {
            this.loginError$.next("Введите пароль");
            return;
        }

        // Find user by username (simplified - in real app would check password)
        const users = ACCOUNT_SERVICE.getUsers();
        const user = users.find(u => u.username === this.loginUsername.trim());

        if (user) {
            ACCOUNT_SERVICE.login(user.id);
            this.statusMessage = "Добро пожаловать, " + user.username + "!";
            this.loginUsername = "";
            this.loginPassword = "";
        } else {
            this.loginError$.next("Пользователь не найден");
        }

        this.root.detectChanges();
    }

    // Registration form handlers
    onRegSubmit(): void {
        this.regError$.next("");

        if (!this.regEmail.trim()) {
            this.regError$.next("Введите email");
            return;
        }

        if (!this.regPassword.trim()) {
            this.regError$.next("Введите пароль");
            return;
        }

        if (this.regPassword !== this.regConfirmPassword) {
            this.regError$.next("Пароли не совпадают");
            return;
        }

        // Simple email validation
        if (!this.regEmail.includes("@")) {
            this.regError$.next("Некорректный email");
            return;
        }

        // In a real app, would create user here
        this.statusMessage = "Регистрация успешно завершена! Теперь войдите.";
        this.showRegForm = false;
        this.showLoginForm = true;
        this.regEmail = "";
        this.regPassword = "";
        this.regConfirmPassword = "";

        this.root.detectChanges();
    }

    // Toggle between login and registration forms
    toggleForms(): void {
        this.showLoginForm = !this.showLoginForm;
        this.showRegForm = !this.showRegForm;
        this.statusMessage = "";
        this.loginError$.next("");
        this.regError$.next("");
        this.root.detectChanges();
    }

    // Search handlers for order search
    onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === "Enter") {
            console.log("Order search query:", this.searchQuery);
            this.statusMessage = "Поиск по заказам: " + this.searchQuery;
            this.root.detectChanges();
        }
    }

    onSearchChange(event: Event): void {
        const target = event.target as HTMLInputElement;
        this.searchQuery = target.value;
        console.log("Search query changed:", this.searchQuery);
    }

    // Search button handlers (mousedown/mouseup/keyup)
    onSearchMousedown(_event: MouseEvent): void {
        console.log("Search button pressed");
    }

    onSearchMouseup(_event: MouseEvent): void {
        console.log("Search button released");
        // Trigger search on mouseup
        if (this.searchQuery.trim()) {
            this.statusMessage = "Поиск по заказам: " + this.searchQuery;
            this.root.detectChanges();
        }
    }

    onSearchKeyup(_event: KeyboardEvent): void {
        // Debounce logic placeholder
        console.log("Search keyup");
    }

    // Logout handler
    onLogout(): void {
        ACCOUNT_SERVICE.logout();
        this.statusMessage = "Вы вышли из системы";
        this.showLoginForm = true;
        this.showRegForm = false;
        this.root.detectChanges();
    }

    // Subroute navigation methods
    showProfile(): void {
        SUB_ROUTE(E_SUB_ROUTE.ACCOUNT_PAGES).SHOW_PAGE(SUB_ROUTE_PAGE.Profile);
    }

    showOrders(): void {
        SUB_ROUTE(E_SUB_ROUTE.ACCOUNT_PAGES).SHOW_PAGE(SUB_ROUTE_PAGE.Orders);
    }

    showSettings(): void {
        SUB_ROUTE(E_SUB_ROUTE.ACCOUNT_PAGES).SHOW_PAGE(SUB_ROUTE_PAGE.Settings);
    }
}