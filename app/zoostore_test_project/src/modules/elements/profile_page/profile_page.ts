import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {THEME_SERVICE, ThemeName} from "../../services/themeService";

export class Profile_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    theme: ThemeName;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.theme = THEME_SERVICE.getTheme();
    }

    toggleTheme(): void {
        this.theme = this.theme === "light" ? "dark" : "light";
        THEME_SERVICE.setTheme(this.theme);
        this.root.detectChanges();
    }

    onCreate(): void {
    }

    onInit(): void {
        console.log("Profile_page initialized");
    }

    onDestroy(): void {
    }
}