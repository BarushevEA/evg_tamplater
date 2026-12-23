import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {THEME_SERVICE, ThemeName} from "../../services/themeService";
import {ACCOUNT_SERVICE, currentUser$} from "../../services/accountService";
import {IUser} from "../../env/types";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {accountTxt} from "../../env/Languages";

export class Settings_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    theme: ThemeName;
    currentLocale: LOCATION;

    // Real logged-in user (null when logged out; password is never rendered).
    currentUser: IUser | null = null;
    // Flat display copies of currentUser.* — qsi-bind resolves flat
    // handler[valueName] only, with no dotted-path resolution.
    displayUsername: string = "";
    displayEmail: string = "";
    displayRole: string = "";
    isLoggedIn: boolean = false;

    // Localized chrome texts (see refreshTexts)
    txtSettingsTitle: string = "";
    txtSettingsSubtitle: string = "";
    txtThemeLabel: string = "";
    txtToggleTheme: string = "";
    txtLanguageLabel: string = "";
    txtCurrentLocale: string = "";
    txtLoggedInAs: string = "";
    txtUsernameLabel: string = "";
    txtEmailLabel: string = "";
    txtRoleLabel: string = "";
    txtNotLoggedIn: string = "";

    private syncDisplayUser(user: IUser | null): void {
        this.displayUsername = user?.username ?? "";
        this.displayEmail = user?.email ?? "";
        this.displayRole = user?.role ?? "";
    }

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.theme = THEME_SERVICE.getTheme();
        this.currentLocale = LOCALIZATION_SERVICE.currentLocation;
        this.currentUser = ACCOUNT_SERVICE.getCurrentUser();
        this.isLoggedIn = this.currentUser !== null;
        this.syncDisplayUser(this.currentUser);
    }

    toggleTheme(): void {
        this.theme = this.theme === "light" ? "dark" : "light";
        THEME_SERVICE.setTheme(this.theme);
        this.root.detectChanges();
    }

    setEn(): void {
        LOCALIZATION_SERVICE.setLocale(LOCATION.EN);
        this.currentLocale = LOCATION.EN;
        this.root.detectChanges();
    }

    setUa(): void {
        LOCALIZATION_SERVICE.setLocale(LOCATION.UA);
        this.currentLocale = LOCATION.UA;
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
            LOCALIZATION_SERVICE.onLocaleChange(locale => {
                this.currentLocale = locale;
                this.refreshTexts();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
        console.log("Settings_page initialized, current user:", this.currentUser);
    }

    refreshTexts(): void {
        this.txtSettingsTitle = LOCALIZATION_SERVICE.getText(accountTxt.settingsTitle);
        this.txtSettingsSubtitle = LOCALIZATION_SERVICE.getText(accountTxt.settingsSubtitle);
        this.txtThemeLabel = LOCALIZATION_SERVICE.getText(accountTxt.themeLabel);
        this.txtToggleTheme = LOCALIZATION_SERVICE.getText(accountTxt.toggleThemeBtn);
        this.txtLanguageLabel = LOCALIZATION_SERVICE.getText(accountTxt.languageLabel);
        this.txtCurrentLocale = LOCALIZATION_SERVICE.getText(accountTxt.currentLocaleLabel);
        this.txtLoggedInAs = LOCALIZATION_SERVICE.getText(accountTxt.loggedInAs);
        this.txtUsernameLabel = LOCALIZATION_SERVICE.getText(accountTxt.usernameLabel);
        this.txtEmailLabel = LOCALIZATION_SERVICE.getText(accountTxt.emailLabel);
        this.txtRoleLabel = LOCALIZATION_SERVICE.getText(accountTxt.roleLabel);
        this.txtNotLoggedIn = LOCALIZATION_SERVICE.getText(accountTxt.notLoggedIn);
    }

    onDestroy(): void {
    }
}
