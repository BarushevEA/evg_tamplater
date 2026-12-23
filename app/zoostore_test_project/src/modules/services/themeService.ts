export type ThemeName = "light" | "dark";

const STORAGE_KEY = "zoostore-theme";
const DEFAULT_THEME: ThemeName = "light";

function isThemeName(value: unknown): value is ThemeName {
    return value === "light" || value === "dark";
}

class ThemeService {
    private currentTheme: ThemeName = DEFAULT_THEME;

    getTheme(): ThemeName {
        return this.currentTheme;
    }

    setTheme(theme: ThemeName): void {
        this.currentTheme = theme;
        this.apply(theme);
        this.persist(theme);
    }

    applyStoredTheme(): void {
        const stored = this.readStored();
        this.currentTheme = isThemeName(stored) ? stored : DEFAULT_THEME;
        this.apply(this.currentTheme);
    }

    private apply(theme: ThemeName): void {
        document.documentElement.setAttribute("data-theme", theme);
    }

    private persist(theme: ThemeName): void {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // localStorage unavailable (private mode / blocked): keep in-memory theme only.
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

export const THEME_SERVICE = new ThemeService();
