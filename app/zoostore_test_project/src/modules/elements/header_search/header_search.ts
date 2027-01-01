import {OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";
import {IProduct} from "../../env/types";
import {CATALOG_SERVICE} from "../../services/catalogService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {catalogTxt} from "../../env/Languages";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";

export class Header_search implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;
    // Search input injected via qsi-inject_to: the compiler overwrites this
    // property with the DOM element itself (rootUtils detectInjections),
    // so handlers must read .value, never treat the field as a string.
    searchInput!: HTMLInputElement;
    searchResults: IProduct[] = [];
    isDropdownOpen = false;
    // Derived boolean: qsi-if is boolean-only, so the no-results row
    // condition is precomputed here instead of expressed in the template.
    isNoResults = false;
    txtNoResults: string = "";

    private query = "";
    private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;
    private closeTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onCreate(): void {
        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                if (this.query.trim().length > 0) {
                    this.recalculate(this.query);
                } else {
                    this.root.detectChanges();
                }
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
    }

    refreshTexts(): void {
        this.txtNoResults = LOCALIZATION_SERVICE.getText(catalogTxt.noResults);
        if (this.searchInput) {
            this.searchInput.placeholder = LOCALIZATION_SERVICE.getText(catalogTxt.searchPlaceholder);
        }
    }

    // Enter: store the trimmed query, close the dropdown instantly and
    // navigate to the search page. An empty (trimmed) query does nothing.
    // No qsi-input exists, so live search is driven by qsi-keyup and
    // Enter by qsi-keydown.
    onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === "Enter") {
            this.cancelPendingSearch();
            const trimmed = this.readSearchValue(event).trim();
            if (trimmed.length === 0) return;
            CATALOG_SERVICE.setSearchQuery(trimmed);
            this.close();
            ROUTE().SHOW_PAGE(ROUTE_COMMAND.SEARCH);
        } else if (event.key === "Escape") {
            this.cancelPendingSearch();
            this.close();
        }
    }

    // Live search: debounce keystrokes, then recalculate from the current
    // .value after 200 ms of silence.
    onSearchKeyup(event: KeyboardEvent): void {
        if (event.key === "Enter" || event.key === "Escape") {
            this.cancelPendingSearch();
            return;
        }
        this.cancelPendingSearch();
        const query = this.readSearchValue(event);
        this.searchDebounceTimer = setTimeout(() => {
            this.searchDebounceTimer = null;
            this.recalculate(query);
        }, 200);
    }

    // Mouse leave: schedule a delayed close so the pointer can travel
    // into the dropdown without dismissing it.
    onSearchMouseLeave(): void {
        this.cancelPendingClose();
        this.closeTimer = setTimeout(() => {
            this.closeTimer = null;
            this.close();
        }, 200);
    }

    // Mouse enter: cancel a pending delayed close only; never reopen.
    onSearchMouseEnter(): void {
        this.cancelPendingClose();
    }

    private recalculate(query: string): void {
        this.cancelPendingClose();
        this.query = query;
        this.searchResults = CATALOG_SERVICE.searchProducts(query);
        this.isDropdownOpen = query.trim().length > 0;
        this.isNoResults = this.isDropdownOpen && this.searchResults.length === 0;
        this.root.detectChanges();
    }

    private close(): void {
        this.cancelPendingClose();
        this.isDropdownOpen = false;
        this.isNoResults = false;
        this.root.detectChanges();
    }

    // A result row click sends its product id to the parent via
    // sendMessageToParent; any string message means "a result was picked",
    // so close the dropdown (see Close-parent design in execution_plan_v2).
    onMessage(message: any): void {
        if (typeof message === "string") {
            this.close();
        }
    }

    onDestroy(): void {
        this.cancelPendingSearch();
        this.cancelPendingClose();
    }

    private readSearchValue(event?: Event): string {
        const target = event?.target as HTMLInputElement | null;
        if (target && typeof target.value === "string") return target.value;
        return this.searchInput ? (this.searchInput.value ?? "") : "";
    }

    private cancelPendingSearch(): void {
        if (this.searchDebounceTimer !== null) {
            clearTimeout(this.searchDebounceTimer);
            this.searchDebounceTimer = null;
        }
    }

    private cancelPendingClose(): void {
        if (this.closeTimer !== null) {
            clearTimeout(this.closeTimer);
            this.closeTimer = null;
        }
    }
}