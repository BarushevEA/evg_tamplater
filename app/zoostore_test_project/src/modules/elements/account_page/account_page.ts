import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {Observable} from "evg_observable";
import {ACCOUNT_SERVICE, currentUser$} from "../../services/accountService";
import {IUser} from "../../env/types";
import {SUB_ROUTE, SUB_ROUTE_COMMAND$} from "qusi/libs/elements/rootElements/appSubRoute";
import {AppWindow} from "qusi/libs/env/browserVariables";
import {E_SUB_ROUTE, SUB_ROUTE_PAGE} from "../../../settings/subRoutesEnums";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {ILocalizedText} from "qusi/libs/elements/AppLocalization/types";
import {accountTxt} from "../../env/Languages";

export class Account_page implements OnInit, OnCreate, OnDestroy {
    name: string;

    // Form fields injected via qsi-inject_to: the compiler overwrites these
    // properties with the DOM elements themselves (rootUtils detectInjections),
    // so handlers must read .value, never treat the field as a string.
    loginUsername!: HTMLInputElement;
    loginPassword!: HTMLInputElement;
    regEmail!: HTMLInputElement;
    regPassword!: HTMLInputElement;
    regConfirmPassword!: HTMLInputElement;
    searchQuery!: HTMLInputElement;

    private inputValue(field: HTMLInputElement | undefined | null): string {
        return field ? (field.value ?? "") : "";
    }

    private clearInput(field: HTMLInputElement | undefined | null): void {
        if (field) field.value = "";
    }

    // UI state
    currentUser: IUser | null = null;
    // Flat display copies of currentUser.* — qsi-bind resolves flat
    // handler[valueName] only, with no dotted-path resolution.
    displayUsername: string = "";
    displayEmail: string = "";
    displayRole: string = "";
    isLoggedIn!: boolean;
    isProfileTab: boolean = false;
    isOrdersTab: boolean = false;
    isSettingsTab: boolean = false;
    showLoginForm: boolean = true;
    showRegForm: boolean = false;
    statusMessage: string = "";

    // Last status source, so refreshTexts() can re-render statusMessage in
    // the new locale with the same payload. statusFormat: "plain" = text only,
    // "named" = text + ", " + payload + "!", "echo" = text + payload.
    private statusKey: ILocalizedText | null = null;
    private statusFormat: "plain" | "named" | "echo" = "plain";
    private statusPayload: string = "";
    // True when statusMessage was set from an already-resolved error string
    // with no tracked key: refreshTexts() clears it instead of showing stale text.
    private statusUntracked: boolean = false;
    // Dictionary key of the error about to be emitted via loginError$/regError$
    // (those observables carry resolved strings, so the key is handed over
    // separately and consumed synchronously by the subscription's setStatus).
    private pendingErrorKey: ILocalizedText | null = null;

    // Observables for form validation
    loginError$: Observable<string> = new Observable<string>("");
    regError$: Observable<string> = new Observable<string>("");

    // Localized chrome texts (see refreshTexts)
    txtPageTitle: string = "";
    txtLoginTitle: string = "";
    txtRegTitle: string = "";
    txtUsernameLabel: string = "";
    txtPasswordLabel: string = "";
    txtEmailLabel: string = "";
    txtConfirmPasswordLabel: string = "";
    txtLoginBtn: string = "";
    txtRegBtn: string = "";
    txtNoAccount: string = "";
    txtHaveAccount: string = "";
    txtWelcomeMsg: string = "";
    txtLoggedInAs: string = "";
    txtRoleLabel: string = "";
    txtOrderSearchTitle: string = "";
    txtSearchBtn: string = "";
    txtProfileNav: string = "";
    txtOrdersNav: string = "";
    txtSettingsNav: string = "";
    txtLogoutBtn: string = "";

    private buildStatusMessage(): string {
        if (!this.statusKey) return "";
        const text = LOCALIZATION_SERVICE.getText(this.statusKey);
        if (this.statusFormat === "named") return text + ", " + this.statusPayload + "!";
        if (this.statusFormat === "echo") return text + this.statusPayload;
        return text;
    }

    private setStatus(key: ILocalizedText, format: "plain" | "named" | "echo" = "plain", payload: string = ""): void {
        this.statusKey = key;
        this.statusFormat = format;
        this.statusPayload = payload;
        this.statusUntracked = false;
        this.statusMessage = this.buildStatusMessage();
    }

    private clearStatus(): void {
        this.statusKey = null;
        this.statusFormat = "plain";
        this.statusPayload = "";
        this.statusUntracked = false;
        this.statusMessage = "";
    }

    private syncDisplayUser(user: IUser | null): void {
        this.displayUsername = user?.username ?? "";
        this.displayEmail = user?.email ?? "";
        this.displayRole = user?.role ?? "";
    }

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.currentUser = ACCOUNT_SERVICE.getCurrentUser();
        this.isLoggedIn = this.currentUser !== null;
        this.syncDisplayUser(this.currentUser);
    }

    onCreate(): void {
        // Subscribe to user changes
        this.root.collect(
            currentUser$.subscribe(user => {
                this.currentUser = user;
                this.isLoggedIn = user !== null;
                this.syncDisplayUser(user);
                this.root.detectChanges();
                if (this.isLoggedIn) {
                    this.applyActiveAria();
                }
            })
        );

        // Subscribe to login errors
        this.root.collect(
            this.loginError$.subscribe(error => {
                if (error) {
                    const key = this.pendingErrorKey;
                    this.pendingErrorKey = null;
                    if (key) {
                        this.setStatus(key);
                    } else {
                        // No tracked key: show the resolved string, but let
                        // refreshTexts() clear it on locale change.
                        this.statusKey = null;
                        this.statusUntracked = true;
                        this.statusMessage = error;
                    }
                    setTimeout(() => {
                        this.clearStatus();
                        this.root.detectChanges();
                    }, 3000);
                }
            })
        );

        // Subscribe to registration errors
        this.root.collect(
            this.regError$.subscribe(error => {
                if (error) {
                    const key = this.pendingErrorKey;
                    this.pendingErrorKey = null;
                    if (key) {
                        this.setStatus(key);
                    } else {
                        // No tracked key: show the resolved string, but let
                        // refreshTexts() clear it on locale change.
                        this.statusKey = null;
                        this.statusUntracked = true;
                        this.statusMessage = error;
                    }
                    setTimeout(() => {
                        this.clearStatus();
                        this.root.detectChanges();
                    }, 3000);
                }
            })
        );

        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                this.root.detectChanges();
            })
        );

        // SUB_ROUTE_COMMAND$ emits only from SHOW_PAGE, never for the initial
        // page (set directly by the subroute element) — see seed in onInit.
        this.root.collect(
            SUB_ROUTE_COMMAND$.subscribe(command => {
                if (!command || command.name !== E_SUB_ROUTE.ACCOUNT_PAGES) return;
                this.syncActive(command.page);
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
        console.log("Account_page initialized, current user:", this.currentUser);
        this.syncActive(this.seedPageFromPath());
    }

    // Mirror of QSI_APP_ROOT_SubRoute's initial-page rule: segment after
    // account_pages in the pathname if it is a registered page, else the
    // registered default. getValue() is stale from a previous visit — not used.
    private seedPageFromPath(): string {
        const segments = AppWindow.location.pathname.split('/').filter(segment => segment.length > 0);
        const index = segments.indexOf(E_SUB_ROUTE.ACCOUNT_PAGES);
        const pageName = index === -1 ? undefined : segments[index + 1];
        return pageName && (Object.values(SUB_ROUTE_PAGE) as string[]).includes(pageName)
            ? pageName
            : SUB_ROUTE_PAGE.Profile;
    }

    syncActive(page: string): void {
        this.isProfileTab = page === SUB_ROUTE_PAGE.Profile;
        this.isOrdersTab = page === SUB_ROUTE_PAGE.Orders;
        this.isSettingsTab = page === SUB_ROUTE_PAGE.Settings;
        this.root.detectChanges();
        this.applyActiveAria();
    }

    // aria-current is imperative (no binding): the onInit seed runs before
    // login on first entry, when .account-nav is not yet in the DOM
    // (qsi-if=isLoggedIn), so re-apply it once the panel is rendered.
    private applyActiveAria(): void {
        const activePage = this.isProfileTab ? SUB_ROUTE_PAGE.Profile
            : this.isOrdersTab ? SUB_ROUTE_PAGE.Orders
            : this.isSettingsTab ? SUB_ROUTE_PAGE.Settings
            : null;
        this.root.querySelectorAll(".account-nav button").forEach(element => {
            if (activePage !== null && element.getAttribute("data-subroute-page") === activePage) {
                element.setAttribute("aria-current", "page");
            } else {
                element.removeAttribute("aria-current");
            }
        });
    }

    refreshTexts(): void {
        this.txtPageTitle = LOCALIZATION_SERVICE.getText(accountTxt.pageTitle);
        this.txtLoginTitle = LOCALIZATION_SERVICE.getText(accountTxt.loginTitle);
        this.txtRegTitle = LOCALIZATION_SERVICE.getText(accountTxt.regTitle);
        this.txtUsernameLabel = LOCALIZATION_SERVICE.getText(accountTxt.usernameLabel);
        this.txtPasswordLabel = LOCALIZATION_SERVICE.getText(accountTxt.passwordLabel);
        this.txtEmailLabel = LOCALIZATION_SERVICE.getText(accountTxt.emailLabel);
        this.txtConfirmPasswordLabel = LOCALIZATION_SERVICE.getText(accountTxt.confirmPasswordLabel);
        this.txtLoginBtn = LOCALIZATION_SERVICE.getText(accountTxt.loginBtn);
        this.txtRegBtn = LOCALIZATION_SERVICE.getText(accountTxt.regBtn);
        this.txtNoAccount = LOCALIZATION_SERVICE.getText(accountTxt.noAccount);
        this.txtHaveAccount = LOCALIZATION_SERVICE.getText(accountTxt.haveAccount);
        this.txtWelcomeMsg = LOCALIZATION_SERVICE.getText(accountTxt.welcomeMsg);
        this.txtLoggedInAs = LOCALIZATION_SERVICE.getText(accountTxt.loggedInAs);
        this.txtRoleLabel = LOCALIZATION_SERVICE.getText(accountTxt.roleLabel);
        this.txtOrderSearchTitle = LOCALIZATION_SERVICE.getText(accountTxt.orderSearchTitle);
        this.txtSearchBtn = LOCALIZATION_SERVICE.getText(accountTxt.searchBtn);
        this.txtProfileNav = LOCALIZATION_SERVICE.getText(accountTxt.profileNav);
        this.txtOrdersNav = LOCALIZATION_SERVICE.getText(accountTxt.ordersNav);
        this.txtSettingsNav = LOCALIZATION_SERVICE.getText(accountTxt.settingsNav);
        this.txtLogoutBtn = LOCALIZATION_SERVICE.getText(accountTxt.logoutBtn);
        if (this.loginUsername) {
            this.loginUsername.placeholder = LOCALIZATION_SERVICE.getText(accountTxt.usernameLabel);
        }
        if (this.loginPassword) {
            this.loginPassword.placeholder = LOCALIZATION_SERVICE.getText(accountTxt.passwordLabel);
        }
        if (this.regEmail) {
            this.regEmail.placeholder = LOCALIZATION_SERVICE.getText(accountTxt.emailLabel);
        }
        if (this.regPassword) {
            this.regPassword.placeholder = LOCALIZATION_SERVICE.getText(accountTxt.passwordLabel);
        }
        if (this.regConfirmPassword) {
            this.regConfirmPassword.placeholder = LOCALIZATION_SERVICE.getText(accountTxt.confirmPasswordLabel);
        }
        if (this.searchQuery) {
            this.searchQuery.placeholder = LOCALIZATION_SERVICE.getText(accountTxt.orderSearchPlaceholder);
        }
        if (this.statusKey) {
            this.statusMessage = this.buildStatusMessage();
        } else if (this.statusUntracked) {
            this.clearStatus();
        }
    }

    onDestroy(): void {
        // Cleanup if needed
    }

    // Login form handlers
    onLoginSubmit(): void {
        this.pendingErrorKey = null;
        this.loginError$.next("");

        const username = this.inputValue(this.loginUsername).trim();
        const password = this.inputValue(this.loginPassword);

        if (!username) {
            this.pendingErrorKey = accountTxt.errEmptyUsername;
            this.loginError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errEmptyUsername));
            return;
        }

        if (!password) {
            this.pendingErrorKey = accountTxt.errEmptyPassword;
            this.loginError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errEmptyPassword));
            return;
        }

        // Both username and password must match (wrong password => null).
        const user = ACCOUNT_SERVICE.login(username, password);

        if (user) {
            this.currentUser = user;
            this.isLoggedIn = true;
            this.syncDisplayUser(user);
            this.showLoginForm = false;
            this.showRegForm = false;
            this.setStatus(accountTxt.welcomeMsg, "named", user.username);
            this.clearInput(this.loginUsername);
            this.clearInput(this.loginPassword);
        } else {
            const errorKey = ACCOUNT_SERVICE.getUsers().some(u => u.username === username)
                ? accountTxt.errWrongPassword
                : accountTxt.errUserNotFound;
            this.pendingErrorKey = errorKey;
            this.loginError$.next(LOCALIZATION_SERVICE.getText(errorKey));
        }

        this.root.detectChanges();
        if (this.isLoggedIn) {
            // Panel/subroute just mounted; the onInit seed found no buttons.
            this.syncActive(this.seedPageFromPath());
        }
    }

    // Registration form handlers
    onRegSubmit(): void {
        this.pendingErrorKey = null;
        this.regError$.next("");

        const email = this.inputValue(this.regEmail).trim();
        const password = this.inputValue(this.regPassword);
        const confirmPassword = this.inputValue(this.regConfirmPassword);

        if (!email) {
            this.pendingErrorKey = accountTxt.errEmptyEmail;
            this.regError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errEmptyEmail));
            return;
        }

        if (!password) {
            this.pendingErrorKey = accountTxt.errEmptyPassword;
            this.regError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errEmptyPassword));
            return;
        }

        if (password !== confirmPassword) {
            this.pendingErrorKey = accountTxt.errPasswordMismatch;
            this.regError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errPasswordMismatch));
            return;
        }

        // Simple email validation
        if (!email.includes("@")) {
            this.pendingErrorKey = accountTxt.errInvalidEmail;
            this.regError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errInvalidEmail));
            return;
        }

        // The form has no username field: derive it from the email local part.
        const newUser: IUser = {
            id: "user_" + Date.now(),
            username: email.split("@")[0],
            email,
            password,
            role: "customer",
        };

        // register() persists the user and logs them in (null on duplicate).
        const registered = ACCOUNT_SERVICE.register(newUser);

        if (registered) {
            this.currentUser = registered;
            this.isLoggedIn = true;
            this.syncDisplayUser(registered);
            this.showRegForm = false;
            this.showLoginForm = false;
            this.setStatus(accountTxt.regSuccess, "named", registered.username);
            this.clearInput(this.regEmail);
            this.clearInput(this.regPassword);
            this.clearInput(this.regConfirmPassword);
        } else {
            this.pendingErrorKey = accountTxt.errDuplicateEmail;
            this.regError$.next(LOCALIZATION_SERVICE.getText(accountTxt.errDuplicateEmail));
        }

        this.root.detectChanges();
        if (this.isLoggedIn) {
            // Panel/subroute just mounted; the onInit seed found no buttons.
            this.syncActive(this.seedPageFromPath());
        }
    }

    // Toggle between login and registration forms
    toggleForms(): void {
        this.showLoginForm = !this.showLoginForm;
        this.showRegForm = !this.showRegForm;
        this.pendingErrorKey = null;
        this.clearStatus();
        this.loginError$.next("");
        this.regError$.next("");
        this.root.detectChanges();
    }

    // Search handlers for order search
    onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === "Enter") {
            const query = this.inputValue(this.searchQuery);
            console.log("Order search query:", query);
            this.setStatus(accountTxt.orderSearchEcho, "echo", query);
            this.root.detectChanges();
        }
    }

    onSearchChange(event: Event): void {
        const target = event.target as HTMLInputElement;
        console.log("Search query changed:", target.value);
    }

    // Search button handlers (mousedown/mouseup/keyup)
    onSearchMousedown(_event: MouseEvent): void {
        console.log("Search button pressed");
    }

    onSearchMouseup(_event: MouseEvent): void {
        console.log("Search button released");
        // Trigger search on mouseup
        const query = this.inputValue(this.searchQuery).trim();
        if (query) {
            this.setStatus(accountTxt.orderSearchEcho, "echo", query);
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
        this.setStatus(accountTxt.logoutMsg);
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