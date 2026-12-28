
import {IChannel, OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {IProduct} from "../../env/types";
import {CATALOG_SERVICE} from "../../services/catalogService";
import {CART_SERVICE} from "../../services/cartService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {catalogTxt} from "../../env/Languages";

export class Product_card implements OnInit, OnCreate, OnDestroy {
    name: string;
    productName: string;
    productDescription: string;
    productPrice: string;
    productImage: string;
    stockLabel: string;
    isOutOfStock: boolean;
    txtAddToCart: string = "";
    txtInStock: string = "";
    txtOutOfStock: string = "";
    ratingChannel!: IChannel;
    private product?: IProduct;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.productName = "";
        this.productDescription = "";
        this.productPrice = "";
        this.productImage = "";
        this.stockLabel = "";
        this.isOutOfStock = false;
    }

    onCreate(): void {
        this.root.onMessage$<IProduct>().subscribe((product: IProduct) => {
            this.applyProduct(product);
        });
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
        this.txtAddToCart = LOCALIZATION_SERVICE.getText(catalogTxt.addToCart);
        this.txtInStock = LOCALIZATION_SERVICE.getText(catalogTxt.inStock);
        this.txtOutOfStock = LOCALIZATION_SERVICE.getText(catalogTxt.outOfStock);
        if (this.product) {
            const fresh = CATALOG_SERVICE.getById(this.product.id);
            if (fresh) this.applyProduct(fresh);
            else this.updateStockLabel();
        }
    }

    onDestroy(): void {
    }

    openProduct(): void {
        if (!this.product) return;
        CATALOG_SERVICE.selectProduct(this.product.id);
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.PRODUCT);
    }

    addToCart(evt: MouseEvent): void {
        // Prevent the click from bubbling to the card's qsi-click handler,
        // which would otherwise navigate to the product detail page.
        evt?.stopPropagation();
        if (this.product) CART_SERVICE.add(this.product.id);
    }

    private applyProduct(product: IProduct): void {
        this.product = product;
        this.productName = product.name;
        this.productDescription = product.description;
        this.productImage = product.image || "";
        
        // Format price with ₽ suffix
        this.productPrice = product.price + "₽";
        
        this.updateStockLabel();
        
        this.ratingChannel?.sendMessage(product.rating ?? 0);
        this.root.detectChanges();
        this.root.querySelector('.card')?.setAttribute('data-id', product.id);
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