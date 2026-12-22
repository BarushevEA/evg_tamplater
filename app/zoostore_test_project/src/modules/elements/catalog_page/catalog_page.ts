
import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ICategory, IProduct} from "../../env/types";
import {CATALOG_SERVICE, catalogFilter$} from "../../services/catalogService";

export class Catalog_page implements OnInit, OnCreate, OnDestroy {
    name: string;
    categories: ICategory[];
    visibleProducts: IProduct[];
    filterLabel!: string;
    searchQuery: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.categories = CATALOG_SERVICE.getCategories();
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

    onSearchKeydown(event: KeyboardEvent): void {
        if (event.key === "Enter") {
            console.log("Search query:", this.searchQuery);
        }
    }

    onSearchKeyup(_event: KeyboardEvent): void {
        // Debounce logic placeholder
    }

    private updateFilterLabel(): void {
        const selectedId = CATALOG_SERVICE.getSelectedCategory();
        if (selectedId) {
            const categoryName = this.getCategoryName(selectedId);
            this.filterLabel = "Категория: " + categoryName;
        } else {
            this.filterLabel = "Все товары";
        }
    }

    private getCategoryName(categoryId: string): string {
        const category = this.categories.find(cat => cat.id === categoryId);
        return category ? category.name : categoryId;
    }
}