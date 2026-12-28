import {OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {LOCALIZATION_SERVICE} from "../services/localizationService";
import {accountTxt, navTxt, timersTxt} from "../env/Languages";

export class AppRoot implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;

    // Localized nav texts (see refreshTexts)
    txtNavCatalog: string = "";
    txtNavCart: string = "";
    txtNavAccount: string = "";
    txtNavTimers: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onMessage(message: any): void {
        console.log(this.root.tagName, "message:", message);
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
        this.txtNavCart = LOCALIZATION_SERVICE.getText(navTxt.navCart);
        this.txtNavAccount = LOCALIZATION_SERVICE.getText(accountTxt.pageTitle);
        this.txtNavTimers = LOCALIZATION_SERVICE.getText(timersTxt.pageTitle);
    }

    onDestroy(): void {
    }

    showCatalog(): void {
        ROUTE().SHOW_PAGE("CATALOG");
    }

    showCart(): void {
        ROUTE().SHOW_PAGE("CART");
    }

    showAccount(): void {
        ROUTE().SHOW_PAGE("ACCOUNT");
    }

    showTimers(): void {
        ROUTE().SHOW_PAGE("TIMERS");
    }
}
