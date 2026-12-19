import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {IBrand, IPerfume} from "../../env/types";
import {CATALOG_SERVICE, catalogFilter$} from "../../services/catalogService";

export class Catalog_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    brands: IBrand[];
    visibleProducts: IPerfume[];
    filterLabel!: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.brands = CATALOG_SERVICE.getBrands();
        this.visibleProducts = CATALOG_SERVICE.getVisibleProducts();
        this.updateFilterLabel();
    }

    onCreate(): void {
        this.root.collect(
            catalogFilter$.subscribe(() => {
                this.visibleProducts = CATALOG_SERVICE.getVisibleProducts();
                this.updateFilterLabel();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    clearFilter(): void {
        CATALOG_SERVICE.clearFilter();
    }

    private updateFilterLabel(): void {
        const selected = CATALOG_SERVICE.getSelectedBrand();
        this.filterLabel = selected ? "Бренд: " + selected : "Все ароматы";
    }
}