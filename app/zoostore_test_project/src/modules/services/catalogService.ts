import {Observable} from "evg_observable";
import {ICategory, IProduct} from "../env/types";
import {PRODUCTS, CATEGORIES, ILocalizedCategory, ILocalizedProduct, ILocalizedSeedText} from "../env/mockData";
import {location$} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";

export const catalogFilter$ = new Observable<string>("");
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

    getSearchQuery(): string {
        return this.searchQuery;
    }

    getVisibleProducts(): IProduct[] {
        const query = this.searchQuery.trim().toLowerCase();
        return this.products
            .filter(product => {
                if (this.selectedCategory && product.category !== this.selectedCategory) return false;
                if (!query) return true;
                return this.matchesQuery(product.name, query) || this.matchesQuery(product.description, query);
            })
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

    setSearchQuery(query: string): void {
        this.searchQuery = query;
        catalogFilter$.next(this.selectedCategory);
    }

    clearFilter(): void {
        this.selectedCategory = "";
        catalogFilter$.next(this.selectedCategory);
    }
}

export const CATALOG_SERVICE = new CatalogService();
