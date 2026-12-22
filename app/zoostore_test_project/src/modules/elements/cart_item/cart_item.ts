import {OnCreate, OnDestroy, OnInit, OnMessage, RootBehavior} from "qusi/libs/env/types";
import {ICartItem} from "../../env/types";
import {CART_SERVICE} from "../../services/cartService";
import {CATALOG_SERVICE} from "../../services/catalogService";

export class Cart_item implements OnInit, OnCreate, OnDestroy, OnMessage {
    name: string;
    imgSrc: string;
    productName: string;
    priceLabel: string;
    quantity: number;
    lineTotal: string;
    private productId?: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.imgSrc = "";
        this.productName = "";
        this.priceLabel = "";
        this.quantity = 0;
        this.lineTotal = "";
    }

    onCreate(): void {
        this.root.onMessage$<ICartItem>().subscribe((item: ICartItem) => {
            this.applyItem(item);
        });
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    increase(): void {
        if (this.productId) CART_SERVICE.changeQuantity(this.productId, 1);
    }

    decrease(): void {
        if (this.productId) CART_SERVICE.changeQuantity(this.productId, -1);
    }

    remove(): void {
        if (this.productId) CART_SERVICE.remove(this.productId);
    }

    onMessage(message: any): void {
        console.log(message);
    }

    private applyItem(item: ICartItem): void {
        this.productId = item.productId;
        this.quantity = item.quantity;
        
        const product = CATALOG_SERVICE.getById(item.productId);
        if (product) {
            this.imgSrc = product.image || "";
            this.productName = product.name;
            this.priceLabel = product.price + "₽";
            this.lineTotal = (product.price * item.quantity) + "₽";
        }
        
        this.root.detectChanges();
    }
}