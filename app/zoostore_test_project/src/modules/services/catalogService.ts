import {Observable} from "evg_observable";
import {ICategory, IProduct} from "../env/types";
import {PRODUCTS, CATEGORIES} from "../env/mockData";

export const catalogFilter$ = new Observable<string>("");

class CatalogService {
    private products: IProduct[] = PRODUCTS;
    private categories: ICategory[] = CATEGORIES;
    private selectedCategory: string = "";

    getProducts(): IProduct[] {
        return this.products;
    }

    getCategories(): ICategory[] {
        return this.categories;
    }

    getSelectedCategory(): string {
        return this.selectedCategory;
    }

    getVisibleProducts(): IProduct[] {
        if (!this.selectedCategory) return this.products;
        return this.products.filter(product => product.category === this.selectedCategory);
    }

    getById(id: string): IProduct | undefined {
        return this.products.find(product => product.id === id);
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