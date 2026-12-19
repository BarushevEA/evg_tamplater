import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {IBrand} from "../../env/types";
import {CATALOG_SERVICE, catalogFilter$} from "../../services/catalogService";

export class Brand_tab implements OnInit, OnCreate, OnDestroy {
    name: string;
    brandName: string;
    isActive: boolean;
    private brand?: IBrand;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.brandName = "";
        this.isActive = false;
    }

    onCreate(): void {
        this.root.onMessage$<IBrand>().subscribe((brand: IBrand) => {
            this.brand = brand;
            this.brandName = brand.name;
            this.isActive = CATALOG_SERVICE.getSelectedBrand() === brand.name;
            this.root.detectChanges();
        });

        this.root.collect(
            catalogFilter$.subscribe(() => {
                if (this.brand) {
                    this.isActive = CATALOG_SERVICE.getSelectedBrand() === this.brand.name;
                    this.root.detectChanges();
                }
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    select(): void {
        if (this.brand) CATALOG_SERVICE.selectBrand(this.brand.name);
    }
}