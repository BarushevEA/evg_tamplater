import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {ICartItem} from "../../env/types";
import {formatPrice, makeBottleImage} from "../../env/visuals";
import {CATALOG_SERVICE} from "../../services/catalogService";
import {CART_SERVICE} from "../../services/cartService";

export class Cart_item implements OnInit, OnCreate, OnDestroy {
    name: string;
    imgSrc: string;
    brandName: string;
    productName: string;
    priceLabel: string;
    quantity: number;
    lineTotal: string;
    private perfumeId?: string;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.imgSrc = "";
        this.brandName = "";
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
        if (this.perfumeId) CART_SERVICE.changeQuantity(this.perfumeId, 1);
    }

    decrease(): void {
        if (this.perfumeId) CART_SERVICE.changeQuantity(this.perfumeId, -1);
    }

    remove(): void {
        if (this.perfumeId) CART_SERVICE.remove(this.perfumeId);
    }

    private applyItem(item: ICartItem): void {
        this.perfumeId = item.perfumeId;
        this.quantity = item.quantity;
        const perfume = CATALOG_SERVICE.getById(item.perfumeId);
        if (perfume) {
            this.imgSrc = makeBottleImage(perfume);
            this.brandName = perfume.brand;
            this.productName = perfume.name;
            this.priceLabel = formatPrice(perfume.price);
            this.lineTotal = formatPrice(perfume.price * item.quantity);
        }
        this.root.detectChanges();
    }
}