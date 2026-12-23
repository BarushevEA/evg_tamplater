import {Observable} from "evg_observable";
import {ICategory, IProduct} from "../env/types";
import {PRODUCTS, CATEGORIES} from "../env/mockData";

export const catalogFilter$ = new Observable<string>("");
export const selectedProduct$ = new Observable<IProduct | undefined>(undefined);

class CatalogService {
    private products: IProduct[] = PRODUCTS;
    private categories: ICategory[] = CATEGORIES;
    private selectedCategory: string = "";
    private searchQuery: string = "";

    getProducts(): IProduct[] {
        return this.products;
    }

    getCategories(): ICategory[] {
        return this.categories;
    }

    getSelectedCategory(): string {
        return this.selectedCategory;
    }

    getSearchQuery(): string {
        return this.searchQuery;
    }

    getVisibleProducts(): IProduct[] {
        const query = this.searchQuery.trim().toLowerCase();
        return this.products.filter(product => {
            if (this.selectedCategory && product.category !== this.selectedCategory) return false;
            if (!query) return true;
            return product.name.toLowerCase().includes(query)
                || (product.description ?? "").toLowerCase().includes(query);
        });
    }

    getById(id: string): IProduct | undefined {
        return this.products.find(product => product.id === id);
    }

    getSelectedProduct(): IProduct | undefined {
        return selectedProduct$.getValue();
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