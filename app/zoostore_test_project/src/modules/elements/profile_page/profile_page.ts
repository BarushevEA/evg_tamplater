import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {THEME_SERVICE, ThemeName} from "../../services/themeService";
import {ACCOUNT_SERVICE, currentUser$} from "../../services/accountService";
import {IUser} from "../../env/types";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {accountTxt} from "../../env/Languages";

export class Profile_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    theme: ThemeName;

    // Real logged-in user (null when logged out; password is never rendered).
    currentUser: IUser | null = null;
    // Flat display copies of currentUser.* — qsi-bind resolves flat
    // handler[valueName] only, with no dotted-path resolution.
    displayUsername: string = "";
    displayEmail: string = "";
    displayRole: string = "";
    isLoggedIn: boolean = false;

    // Localized chrome texts (see refreshTexts)
    txtProfileTitle: string = "";
    txtUsernameLabel: string = "";
    txtEmailLabel: string = "";
    txtRoleLabel: string = "";
    txtThemeLabel: string = "";
    txtToggleTheme: string = "";
    txtPleaseLogin: string = "";
    txtProfileHint: string = "";

    private syncDisplayUser(user: IUser | null): void {
        this.displayUsername = user?.username ?? "";
        this.displayEmail = user?.email ?? "";
        this.displayRole = user?.role ?? "";
    }

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.theme = THEME_SERVICE.getTheme();
        this.currentUser = ACCOUNT_SERVICE.getCurrentUser();
        this.isLoggedIn = this.currentUser !== null;
        this.syncDisplayUser(this.currentUser);
    }

    toggleTheme(): void {
        this.theme = this.theme === "light" ? "dark" : "light";
        THEME_SERVICE.setTheme(this.theme);
        this.root.detectChanges();
    }

    onCreate(): void {
        this.root.collect(
            currentUser$.subscribe(user => {
                this.currentUser = user;
                this.isLoggedIn = user !== null;
                this.syncDisplayUser(user);
                this.root.detectChanges();
            })
        );

        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
        console.log("Profile_page initialized, current user:", this.currentUser);
    }

    refreshTexts(): void {
        this.txtProfileTitle = LOCALIZATION_SERVICE.getText(accountTxt.profileTitle);
        this.txtUsernameLabel = LOCALIZATION_SERVICE.getText(accountTxt.usernameLabel);
        this.txtEmailLabel = LOCALIZATION_SERVICE.getText(accountTxt.emailLabel);
        this.txtRoleLabel = LOCALIZATION_SERVICE.getText(accountTxt.roleLabel);
        this.txtThemeLabel = LOCALIZATION_SERVICE.getText(accountTxt.themeLabel);
        this.txtToggleTheme = LOCALIZATION_SERVICE.getText(accountTxt.toggleThemeBtn);
        this.txtPleaseLogin = LOCALIZATION_SERVICE.getText(accountTxt.pleaseLogin);
        this.txtProfileHint = LOCALIZATION_SERVICE.getText(accountTxt.profileHint);
    }

    onDestroy(): void {
    }
}