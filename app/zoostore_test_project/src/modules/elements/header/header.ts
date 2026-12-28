import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE, ROUTE_COMMAND$} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {accountTxt, navTxt, timersTxt} from "../../env/Languages";

export class Header implements OnInit, OnCreate, OnDestroy {
    name: string;

    // Localized nav texts (see refreshTexts)
    txtNavCatalog: string = "";
    txtNavAccount: string = "";
    txtNavTimers: string = "";

    isCatalog: boolean = false;
    isAccount: boolean = false;
    isTimers: boolean = false;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onCreate(): void {
        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                this.root.detectChanges();
            })
        );
        this.root.collect(
            ROUTE_COMMAND$.subscribe(command => {
                this.syncActive(command);
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
        this.syncActive(ROUTE_COMMAND$.getValue());
    }

    syncActive(command: string): void {
        this.isCatalog = command === ROUTE_COMMAND.CATALOG;
        this.isAccount = command === ROUTE_COMMAND.ACCOUNT;
        this.isTimers = command === ROUTE_COMMAND.TIMERS;
        this.root.detectChanges();
        const activeCommand = this.isCatalog ? ROUTE_COMMAND.CATALOG
            : this.isAccount ? ROUTE_COMMAND.ACCOUNT
            : this.isTimers ? ROUTE_COMMAND.TIMERS
            : null;
        this.root.querySelectorAll(".app_nav_item").forEach(element => {
            if (activeCommand !== null && element.getAttribute("data-route-command") === activeCommand) {
                element.setAttribute("aria-current", "page");
            } else {
                element.removeAttribute("aria-current");
            }
        });
    }

    refreshTexts(): void {
        this.txtNavCatalog = LOCALIZATION_SERVICE.getText(navTxt.navCatalog);
        this.txtNavAccount = LOCALIZATION_SERVICE.getText(accountTxt.pageTitle);
        this.txtNavTimers = LOCALIZATION_SERVICE.getText(timersTxt.pageTitle);
    }

    onDestroy(): void {
    }

    showCatalog(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.CATALOG);
    }

    showAccount(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.ACCOUNT);
    }

    showTimers(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.TIMERS);
    }
}
