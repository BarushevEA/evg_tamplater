
import {IChannel, OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {IProduct} from "../../env/types";
import {CART_SERVICE} from "../../services/cartService";

export class Product_card implements OnInit, OnCreate, OnDestroy {
    name: string;
    productName: string;
    productDescription: string;
    productPrice: string;
    productImage: string;
    stockLabel: string;
    isOutOfStock: boolean;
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
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    onDblClick(): void {
        console.log("Quick view for product:", this.product?.name);
    }

    addToCart(): void {
        if (this.product) CART_SERVICE.add(this.product.id);
    }

    private applyProduct(product: IProduct): void {
        this.product = product;
        this.productName = product.name;
        this.productDescription = product.description;
        this.productImage = product.image || "";
        
        // Format price with ₽ suffix
        this.productPrice = product.price + "₽";
        
        // Calculate stock label
        if (product.stock > 0) {
            this.stockLabel = "В наличии: " + product.stock;
            this.isOutOfStock = false;
        } else {
            this.stockLabel = "Нет в наличии";
            this.isOutOfStock = true;
        }
        
        this.ratingChannel?.sendMessage(product.rating ?? 0);
        this.root.detectChanges();
    }
}