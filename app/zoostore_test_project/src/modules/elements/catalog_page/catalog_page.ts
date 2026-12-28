
import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ICategory, IProduct} from "../../env/types";
import {CATALOG_SERVICE, catalogFilter$} from "../../services/catalogService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {catalogTxt} from "../../env/Languages";

export class Catalog_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    categories: ICategory[];
    visibleProducts: IProduct[];
    filterLabel!: string;
    // Search input injected via qsi-inject_to: the compiler overwrites this
    // property with the DOM element itself (rootUtils detectInjections),
    // so handlers must read .value, never treat the field as a string.
    searchQuery!: HTMLInputElement;

    private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

    // Localized text
    txtAllProducts: string = "";
    txtSearchBtn: string = "";
    txtClearBtn: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.categories = CATALOG_SERVICE.getCategories();
        this.visibleProducts = CATALOG_SERVICE.getVisibleProducts();
        this.updateFilterLabel();
    }

    onCreate(): void {
        this.root.collect(
            catalogFilter$.subscribe(() => {
                this.categories = CATALOG_SERVICE.getCategories();
                this.visibleProducts = CATALOG_SERVICE.getVisibleProducts();
                this.updateFilterLabel();
                this.root.detectChanges();
            })
        );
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
        this.txtAllProducts = LOCALIZATION_SERVICE.getText(catalogTxt.allProducts);
        this.txtSearchBtn = LOCALIZATION_SERVICE.getText(catalogTxt.searchBtn);
        this.txtClearBtn = LOCALIZATION_SERVICE.getText(catalogTxt.clearBtn);
        if (this.searchQuery) {
            this.searchQuery.placeholder = LOCALIZATION_SERVICE.getText(catalogTxt.searchPlaceholder);
        }
        this.updateFilterLabel();
    }

    onDestroy(): void {
        this.cancelPendingSearch();
    }

    clearFilter(): void {
        CATALOG_SERVICE.clearFilter();
    }

    // Enter: apply the query immediately, dropping any pending debounced push.
    // No qsi-input exists (libs/enums/E_DATA_MARKER.ts has no ON_INPUT), so
    // live search is driven by qsi-keyup and Enter by qsi-keydown.
    onSearchKeydown(event: KeyboardEvent): void {
        if (event.key !== "Enter") return;
        this.cancelPendingSearch();
        this.pushSearchQuery(this.readSearchValue(event));
    }

    // Live search: debounce keystrokes, then push the current .value.
    // setSearchQuery() emits catalogFilter$, whose onCreate subscription
    // refreshes visibleProducts and calls root.detectChanges().
    onSearchKeyup(event: KeyboardEvent): void {
        this.cancelPendingSearch();
        const query = this.readSearchValue(event);
        this.searchDebounceTimer = setTimeout(() => {
            this.searchDebounceTimer = null;
            this.pushSearchQuery(query);
        }, 200);
    }

    search(): void {
        this.cancelPendingSearch();
        this.pushSearchQuery(this.inputValue(this.searchQuery));
    }

    clearSearch(): void {
        this.cancelPendingSearch();
        this.clearInput(this.searchQuery);
        CATALOG_SERVICE.setSearchQuery("");
    }

    private inputValue(field: HTMLInputElement | undefined | null): string {
        return field ? (field.value ?? "") : "";
    }

    private clearInput(field: HTMLInputElement | undefined | null): void {
        if (field) field.value = "";
    }

    private readSearchValue(event?: Event): string {
        const target = event?.target as HTMLInputElement | null;
        if (target && typeof target.value === "string") return target.value;
        return this.inputValue(this.searchQuery);
    }

    private pushSearchQuery(query: string): void {
        if (query === CATALOG_SERVICE.getSearchQuery()) return;
        CATALOG_SERVICE.setSearchQuery(query);
    }

    private cancelPendingSearch(): void {
        if (this.searchDebounceTimer !== null) {
            clearTimeout(this.searchDebounceTimer);
            this.searchDebounceTimer = null;
        }
    }

    private updateFilterLabel(): void {
        const selectedId = CATALOG_SERVICE.getSelectedCategory();
        if (selectedId) {
            const categoryName = this.getCategoryName(selectedId);
            this.filterLabel = LOCALIZATION_SERVICE.getText(catalogTxt.filterLabel) + categoryName;
        } else {
            this.filterLabel = LOCALIZATION_SERVICE.getText(catalogTxt.allProducts);
        }
    }

    private getCategoryName(categoryId: string): string {
        const category = CATALOG_SERVICE.getCategories().find(cat => cat.id === categoryId);
        return category ? category.name : categoryId;
    }
}