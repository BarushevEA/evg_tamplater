import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {IPerfume} from "../../env/types";
import {formatPrice, makeBottleImage} from "../../env/visuals";
import {CART_SERVICE} from "../../services/cartService";

export class Product_card implements OnInit, OnCreate, OnDestroy {
    name: string;
    imgSrc: string;
    brandName: string;
    productName: string;
    description: string;
    gender: string;
    concentration: string;
    volume: string;
    notes: string;
    priceLabel: string;
    private perfume?: IPerfume;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.imgSrc = "";
        this.brandName = "";
        this.productName = "";
        this.description = "";
        this.gender = "";
        this.concentration = "";
        this.volume = "";
        this.notes = "";
        this.priceLabel = "";
    }

    onCreate(): void {
        this.root.onMessage$<IPerfume>().subscribe((perfume: IPerfume) => {
            this.applyPerfume(perfume);
        });
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    addToCart(): void {
        if (this.perfume) CART_SERVICE.add(this.perfume.id);
    }

    private applyPerfume(perfume: IPerfume): void {
        this.perfume = perfume;
        this.imgSrc = makeBottleImage(perfume);
        this.brandName = perfume.brand;
        this.productName = perfume.name;
        this.description = perfume.description;
        this.gender = perfume.gender;
        this.concentration = perfume.concentration;
        this.volume = perfume.volume;
        this.notes = perfume.topNotes + " → " + perfume.heartNotes + " → " + perfume.baseNotes;
        this.priceLabel = formatPrice(perfume.price);
        this.root.detectChanges();
    }
}