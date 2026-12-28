import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {accountTxt, navTxt, timersTxt} from "../../env/Languages";

export class Header implements OnInit, OnCreate, OnDestroy {
    name: string;

    // Localized nav texts (see refreshTexts)
    txtNavCatalog: string = "";
    txtNavAccount: string = "";
    txtNavTimers: string = "";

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
    }

    onInit(): void {
        this.refreshTexts();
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
