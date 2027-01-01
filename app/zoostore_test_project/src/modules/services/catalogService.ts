import {Observable} from "evg_observable";
import {ICategory, IProduct} from "../env/types";
import {PRODUCTS, CATEGORIES, ILocalizedCategory, ILocalizedProduct, ILocalizedSeedText} from "../env/mockData";
import {location$} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";

export const catalogFilter$ = new Observable<string>("");
export const searchQuery$ = new Observable<string>("");
export const selectedProduct$ = new Observable<IProduct | undefined>(undefined);

class CatalogService {
    private products: ILocalizedProduct[] = PRODUCTS;
    private categories: ILocalizedCategory[] = CATEGORIES;
    private selectedCategory: string = "";
    private searchQuery: string = "";

    constructor() {
        location$.subscribe(() => {
            catalogFilter$.next(this.selectedCategory);
        });
    }

    private resolveText(text: ILocalizedSeedText): string {
        const current = location$.getValue() ?? LOCATION.EN;
        const byCurrent = (text as unknown as Record<string, string | undefined>)[current];
        return byCurrent ?? text.EN ?? text.RU ?? Object.values(text).find((value) => !!value) ?? "";
    }

    private toFlatProduct(product: ILocalizedProduct): IProduct {
        return {...product, name: this.resolveText(product.name), description: this.resolveText(product.description)};
    }

    private toFlatCategory(category: ILocalizedCategory): ICategory {
        return {...category, name: this.resolveText(category.name)};
    }

    private matchesQuery(text: ILocalizedSeedText, query: string): boolean {
        return Object.values(text).some((value) => value.toLowerCase().includes(query));
    }

    getProducts(): IProduct[] {
        return this.products.map((product) => this.toFlatProduct(product));
    }

    getCategories(): ICategory[] {
        return this.categories.map((category) => this.toFlatCategory(category));
    }

    getSelectedCategory(): string {
        return this.selectedCategory;
    }

    private filterByQuery(query: string): ILocalizedProduct[] {
        const normalized = query.trim().toLowerCase();
        if (!normalized) return [];
        return this.products
            .filter(product => this.matchesQuery(product.name, normalized) || this.matchesQuery(product.description, normalized));
    }

    searchProducts(query: string): IProduct[] {
        return this.filterByQuery(query)
            .slice(0, 7)
            .map((product) => this.toFlatProduct(product));
    }

    searchAllProducts(query: string): IProduct[] {
        return this.filterByQuery(query)
            .map((product) => this.toFlatProduct(product));
    }

    setSearchQuery(query: string): void {
        this.searchQuery = query.trim();
        searchQuery$.next(this.searchQuery);
    }

    getSearchQuery(): string {
        return this.searchQuery;
    }

    getVisibleProducts(): IProduct[] {
        return this.products
            .filter(product => !this.selectedCategory || product.category === this.selectedCategory)
            .map((product) => this.toFlatProduct(product));
    }

    getById(id: string): IProduct | undefined {
        const product = this.products.find(product => product.id === id);
        return product ? this.toFlatProduct(product) : undefined;
    }

    getSelectedProduct(): IProduct | undefined {
        const selected = selectedProduct$.getValue();
        return selected ? this.getById(selected.id) : undefined;
    }

    selectProduct(id: string): void {
        selectedProduct$.next(this.getById(id));
    }

    selectCategory(category: string): void {
        this.selectedCategory = (this.selectedCategory === category) ? "" : category;
        catalogFilter$.next(this.selectedCategory);
    }

    clearFilter(): void {
        this.selectedCategory = "";
        catalogFilter$.next(this.selectedCategory);
    }
}

export const CATALOG_SERVICE = new CatalogService();
