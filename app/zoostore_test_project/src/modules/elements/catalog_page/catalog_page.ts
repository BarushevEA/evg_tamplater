
import {OnCreate, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ICategory, IProduct} from "../../env/types";
import {CATALOG_SERVICE, catalogFilter$} from "../../services/catalogService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {catalogTxt} from "../../env/Languages";

export class Catalog_page implements OnInit, OnCreate {
    name: string;
    categories: ICategory[];
    visibleProducts: IProduct[];
    filterLabel!: string;

    // Localized text
    txtAllProducts: string = "";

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
        this.updateFilterLabel();
    }

    clearFilter(): void {
        CATALOG_SERVICE.clearFilter();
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