import {APP_LOCALE, location$} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {ILocalizedText} from "qusi/libs/elements/AppLocalization/types";

const STORAGE_KEY = "zoostore-locale";

const LOCALE_TO_LANG: Partial<Record<LOCATION, string>> = {
    [LOCATION.EN]: "en",
    [LOCATION.UA]: "uk",
    [LOCATION.RU]: "ru",
};

function isSupportedLocale(value: unknown): value is LOCATION {
    return value === LOCATION.EN || value === LOCATION.UA || value === LOCATION.RU;
}

function localeFromNavigator(): LOCATION | undefined {
    if (typeof navigator === "undefined") {
        return undefined;
    }
    const primarySubtag = navigator.language?.split(/[-_]/)[0]?.toLowerCase();
    switch (primarySubtag) {
        case "en":
            return LOCATION.EN;
        case "uk":
        case "ua":
            return LOCATION.UA;
        case "ru":
            return LOCATION.RU;
        default:
            return undefined;
    }
}

class LocalizationService {
    get currentLocation(): LOCATION {
        return APP_LOCALE.currentLocation;
    }

    getText(textBlock: ILocalizedText): string {
        return APP_LOCALE.getLocalizedTextByLocation(textBlock);
    }

    setLocale(locale: LOCATION): void {
        if (!isSupportedLocale(locale)) {
            return;
        }
        this.apply(locale);
        this.persist(locale);
    }

    applyInitialLocale(): LOCATION {
        const locale = this.resolveInitialLocale();
        this.apply(locale);
        return locale;
    }

    onLocaleChange(callback: (locale: LOCATION) => void) {
        return location$.subscribe(callback);
    }

    private resolveInitialLocale(): LOCATION {
        const stored = this.readStored();
        if (isSupportedLocale(stored)) {
            return stored;
        }
        return localeFromNavigator() ?? LOCATION.EN;
    }

    private apply(locale: LOCATION): void {
        APP_LOCALE.setLocation(locale);
        const lang = LOCALE_TO_LANG[locale];
        if (lang) {
            document.documentElement.lang = lang;
        }
    }

    private persist(locale: LOCATION): void {
        try {
            localStorage.setItem(STORAGE_KEY, locale);
        } catch {
            // localStorage unavailable (private mode / blocked): keep in-memory locale only.
        }
    }

    private readStored(): string | null {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch {
            return null;
        }
    }
}

export const LOCALIZATION_SERVICE = new LocalizationService();
export {location$};