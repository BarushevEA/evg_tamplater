
import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ICategory} from "../../env/types";
import {CATALOG_SERVICE, catalogFilter$} from "../../services/catalogService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";

export class Category_tab implements OnInit, OnCreate, OnDestroy {
    name: string;
    categoryName: string;
    categoryIcon: string;
    isActive: boolean;
    isHovered: boolean;
    private category?: ICategory;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.categoryName = "";
        this.categoryIcon = "";
        this.isActive = false;
        this.isHovered = false;
    }

    onCreate(): void {
        this.root.onMessage$<ICategory>().subscribe((category: ICategory) => {
            this.category = category;
            this.categoryName = category.name;
            this.categoryIcon = category.icon || "";
            this.isActive = CATALOG_SERVICE.getSelectedCategory() === category.id;
            this.root.detectChanges();
            this.root.querySelector('.category_tab')?.setAttribute('data-id', category.id);
        });

        this.root.collect(
            catalogFilter$.subscribe(() => {
                if (this.category) {
                    this.isActive = CATALOG_SERVICE.getSelectedCategory() === this.category.id;
                    this.root.detectChanges();
                }
            })
        );
        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                if (this.category) {
                    const fresh = CATALOG_SERVICE.getCategories().find(item => item.id === this.category!.id);
                    if (fresh) {
                        this.category = fresh;
                        this.categoryName = fresh.name;
                        this.categoryIcon = fresh.icon || "";
                    }
                }
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    select(): void {
        if (this.category) CATALOG_SERVICE.selectCategory(this.category.id);
    }

    onMouseEnter(): void {
        this.isHovered = true;
        this.root.detectChanges();
    }

    onMouseLeave(): void {
        this.isHovered = false;
        this.root.detectChanges();
    }
}