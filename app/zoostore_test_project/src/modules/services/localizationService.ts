import {APP_LOCALE, location$} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {ILocalizedText} from "qusi/libs/elements/AppLocalization/types";

class LocalizationService {
    get currentLocation(): LOCATION {
        return APP_LOCALE.currentLocation;
    }

    getText(textBlock: ILocalizedText): string {
        return APP_LOCALE.getLocalizedTextByLocation(textBlock);
    }

    setLocale(locale: LOCATION): void {
        APP_LOCALE.setLocation(locale);
    }

    onLocaleChange(callback: (locale: LOCATION) => void) {
        return location$.subscribe(callback);
    }
}

export const LOCALIZATION_SERVICE = new LocalizationService();
export {location$};