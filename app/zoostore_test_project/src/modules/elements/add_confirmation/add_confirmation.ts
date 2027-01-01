import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {ICartItem, IProduct} from "../../env/types";
import {CATALOG_SERVICE} from "../../services/catalogService";
import {CART_SERVICE, cartItems$} from "../../services/cartService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {cartTxt, catalogTxt} from "../../env/Languages";

export class Add_confirmation implements OnInit, OnCreate, OnDestroy {
    name: string;
    isVisible: boolean;
    productImage: string;
    productName: string;
    productPrice: string;
    quantity: number;
    lineTotal: string;
    txtAddedToCart: string = "";
    txtCheckout: string = "";
    txtContinueShopping: string = "";
    private product?: IProduct;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.isVisible = false;
        this.productImage = "";
        this.productName = "";
        this.productPrice = "";
        this.quantity = 0;
        this.lineTotal = "";
    }

    onCreate(): void {
        this.root.onMessage$<IProduct>().subscribe((product: IProduct) => {
            this.applyProduct(product);
        });
        this.root.collect(
            cartItems$.subscribe((items?: ICartItem[]) => {
                this.syncFromCart(items, true);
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
        this.txtAddedToCart = LOCALIZATION_SERVICE.getText(catalogTxt.addedToCart);
        this.txtCheckout = LOCALIZATION_SERVICE.getText(cartTxt.checkout);
        this.txtContinueShopping = LOCALIZATION_SERVICE.getText(cartTxt.continueShopping);
        if (this.product) this.syncFromCart();
    }

    onDestroy(): void {
    }

    increase(): void {
        if (this.product) CART_SERVICE.changeQuantity(this.product.id, 1);
    }

    decrease(): void {
        if (this.product) CART_SERVICE.changeQuantity(this.product.id, -1);
    }

    close(): void {
        this.isVisible = false;
        this.root.detectChanges();
    }

    continueShopping(): void {
        // Close only: no route change (unlike cart_page.continueShopping).
        this.close();
    }

    checkout(): void {
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.CART);
    }

    private applyProduct(product: IProduct): void {
        if (!product) return;
        this.product = product;
        this.isVisible = true;
        this.syncFromCart();
        this.root.detectChanges();
        this.root.querySelector('.add_confirmation')?.setAttribute('data-id', product.id);
    }

    private syncFromCart(items?: ICartItem[], hideIfMissing = false): void {
        if (!this.product) return;
        const fresh = CATALOG_SERVICE.getById(this.product.id) ?? this.product;
        this.product = fresh;
        this.productImage = fresh.image || "";
        this.productName = fresh.name;
        this.productPrice = fresh.price + "₽";
        const source = Array.isArray(items) ? items : CART_SERVICE.getItems();
        const found = source.find(item => item.productId === fresh.id);
        if (!found) {
            if (hideIfMissing) {
                this.isVisible = false;
                this.quantity = 0;
                this.lineTotal = "";
            } else {
                this.quantity = 1;
                this.lineTotal = fresh.price + "₽";
            }
            return;
        }
        this.quantity = found.quantity;
        this.lineTotal = (fresh.price * found.quantity) + "₽";
    }
}
