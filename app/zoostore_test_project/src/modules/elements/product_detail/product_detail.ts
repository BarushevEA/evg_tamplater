import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {IProduct} from "../../env/types";
import {CATALOG_SERVICE, selectedProduct$} from "../../services/catalogService";
import {CART_SERVICE} from "../../services/cartService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {catalogTxt, navTxt} from "../../env/Languages";

export class Product_detail implements OnInit, OnCreate, OnDestroy {
    name: string;
    productName: string;
    productDescription: string;
    productPrice: string;
    productImage: string;
    productCategory: string;
    stockLabel: string;
    isOutOfStock: boolean;
    hasProduct: boolean;
    txtAddToCart: string = "";
    txtInStock: string = "";
    txtOutOfStock: string = "";
    txtBack: string = "";
    txtProductNotFound: string = "";
    txtCategoryLabel: string = "";
    txtNavCatalog: string = "";
    private product?: IProduct;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.productName = "";
        this.productDescription = "";
        this.productPrice = "";
        this.productImage = "";
        this.productCategory = "";
        this.stockLabel = "";
        this.isOutOfStock = false;
        this.hasProduct = false;
    }

    onCreate(): void {
        // selectedProduct$ does not replay its current value on subscribe,
        // so a product selected before this element mounts is picked up
        // in onInit() via CATALOG_SERVICE.getSelectedProduct(); this
        // subscription only covers selectProduct() calls after mount.
        this.root.collect(
            selectedProduct$.subscribe(product => {
                this.applyProduct(product);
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
        this.applyProduct(CATALOG_SERVICE.getSelectedProduct());
    }

    onDestroy(): void {
    }

    refreshTexts(): void {
        this.txtAddToCart = LOCALIZATION_SERVICE.getText(catalogTxt.addToCart);
        this.txtInStock = LOCALIZATION_SERVICE.getText(catalogTxt.inStock);
        this.txtOutOfStock = LOCALIZATION_SERVICE.getText(catalogTxt.outOfStock);
        this.txtBack = LOCALIZATION_SERVICE.getText(catalogTxt.back);
        this.txtProductNotFound = LOCALIZATION_SERVICE.getText(catalogTxt.productNotFound);
        this.txtCategoryLabel = LOCALIZATION_SERVICE.getText(catalogTxt.categoryLabel);
        this.txtNavCatalog = LOCALIZATION_SERVICE.getText(navTxt.navCatalog);
        if (this.product) {
            const fresh = CATALOG_SERVICE.getSelectedProduct();
            if (fresh) this.applyProduct(fresh);
            else this.updateStockLabel();
        }
    }

    addToCart(): void {
        if (this.product && this.product.stock > 0) CART_SERVICE.add(this.product.id);
    }

    goBack(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.CATALOG);
    }

    private applyProduct(product: IProduct | undefined): void {
        this.product = product;
        this.hasProduct = !!product;
        if (!product) {
            this.productName = "";
            this.productDescription = "";
            this.productPrice = "";
            this.productImage = "";
            this.productCategory = "";
            this.stockLabel = "";
            this.isOutOfStock = false;
            this.root.querySelector('.product_detail')?.removeAttribute('data-id');
            return;
        }
        this.productName = product.name;
        this.productDescription = product.description;
        this.productImage = product.image || "";
        this.productPrice = product.price + "₽";
        const category = CATALOG_SERVICE.getCategories().find(item => item.id === product.category);
        this.productCategory = category ? category.name : product.category;
        this.updateStockLabel();
        this.root.querySelector('.product_detail')?.setAttribute('data-id', product.id);
    }

    private updateStockLabel(): void {
        if (!this.product) return;
        if (this.product.stock > 0) {
            this.stockLabel = (this.txtInStock || LOCALIZATION_SERVICE.getText(catalogTxt.inStock)) + ": " + this.product.stock;
            this.isOutOfStock = false;
        } else {
            this.stockLabel = this.txtOutOfStock || LOCALIZATION_SERVICE.getText(catalogTxt.outOfStock);
            this.isOutOfStock = true;
        }
    }
}
