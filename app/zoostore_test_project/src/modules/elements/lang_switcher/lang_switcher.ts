import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";

export class Lang_switcher implements OnInit, OnCreate, OnDestroy {
    name: string;
    isEn: boolean;
    isUa: boolean;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.isEn = true;
        this.isUa = false;
    }

    onCreate(): void {
        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(locale => {
                this.isEn = locale === LOCATION.EN;
                this.isUa = locale === LOCATION.UA;
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
        this.isEn = LOCALIZATION_SERVICE.currentLocation === LOCATION.EN;
        this.isUa = LOCALIZATION_SERVICE.currentLocation === LOCATION.UA;
    }

    onDestroy(): void {
    }

    setEn(): void {
        LOCALIZATION_SERVICE.setLocale(LOCATION.EN);
    }

    setUa(): void {
        LOCALIZATION_SERVICE.setLocale(LOCATION.UA);
    }
}