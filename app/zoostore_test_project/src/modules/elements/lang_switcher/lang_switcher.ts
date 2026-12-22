import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {APP_LOCALE} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";

export class Lang_switcher implements OnInit, OnCreate, OnDestroy {
    name: string;
    localeTxt!: LOCATION;
    private localeSubscription: { unsubscribe(): void } | null = null;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onCreate(): void {
        this.localeSubscription = this.root
            .onMessage$<LOCATION>()
            .subscribe(locale => {
                this.localeTxt = locale;
                this.root.detectChanges();
            });
    }

    onInit(): void {
        this.localeTxt = APP_LOCALE.currentLocation;
    }

    onDestroy(): void {
        if (this.localeSubscription) {
            this.localeSubscription.unsubscribe();
            this.localeSubscription = null;
        }
    }

    setLocale(locale: LOCATION): void {
        LOCALIZATION_SERVICE.setLocale(locale);
    }
}