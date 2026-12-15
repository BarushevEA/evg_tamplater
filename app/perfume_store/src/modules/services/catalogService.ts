import {Observable} from "../../../../../libs/Observables";
import {IBrand, IPerfume} from "../env/types";
import {BRANDS, PRODUCTS} from "../env/mockData";

export const catalogFilter$ = new Observable<string>("");

class CatalogService {
    private products: IPerfume[] = PRODUCTS;
    private brands: IBrand[] = BRANDS;
    private selectedBrand: string = "";

    getProducts(): IPerfume[] {
        return this.products;
    }

    getBrands(): IBrand[] {
        return this.brands;
    }

    getSelectedBrand(): string {
        return this.selectedBrand;
    }

    getVisibleProducts(): IPerfume[] {
        if (!this.selectedBrand) return this.products;
        return this.products.filter(product => product.brand === this.selectedBrand);
    }

    getById(id: string): IPerfume | undefined {
        return this.products.find(product => product.id === id);
    }

    selectBrand(brand: string): void {
        this.selectedBrand = (this.selectedBrand === brand) ? "" : brand;
        catalogFilter$.next(this.selectedBrand);
    }

    clearFilter(): void {
        this.selectedBrand = "";
        catalogFilter$.next(this.selectedBrand);
    }
}

export const CATALOG_SERVICE = new CatalogService();