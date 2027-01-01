import {Observable} from "evg_observable";
import {ICartItem} from "../env/types";
import {CATALOG_SERVICE} from "./catalogService";

export const cartItems$ = new Observable<ICartItem[]>([]);

class CartService {
    private items: ICartItem[] = [];

    getItems(): ICartItem[] {
        return this.items;
    }

    getCount(): number {
        let count = 0;
        for (let i = 0; i < this.items.length; i++) count += this.items[i].quantity;
        return count;
    }

    getTotal(): number {
        let total = 0;
        for (let i = 0; i < this.items.length; i++) {
            const product = CATALOG_SERVICE.getById(this.items[i].productId);
            if (product) total += product.price * this.items[i].quantity;
        }
        return total;
    }

    add(productId: string): void {
        const product = CATALOG_SERVICE.getById(productId);
        if (!product || product.stock <= 0) return;
        const existing = this.items.find(item => item.productId === productId);
        if (existing && existing.quantity >= product.stock) return;
        if (existing) {
            this.items = this.items.map(item => {
                if (item.productId !== productId) return item;
                return {productId: item.productId, quantity: item.quantity + 1};
            });
        } else {
            this.items = [...this.items, {productId: productId, quantity: 1}];
        }
        cartItems$.next([...this.items]);
    }

    changeQuantity(productId: string, delta: number): void {
        const product = CATALOG_SERVICE.getById(productId);
        if (!product) return;
        const existing = this.items.find(item => item.productId === productId);
        if (!existing) return;
        const newQuantity = Math.min(existing.quantity + delta, product.stock);
        if (newQuantity === existing.quantity) return;
        this.items = this.items.map(item => {
            if (item.productId !== productId) return item;
            return {productId: item.productId, quantity: newQuantity};
        }).filter(item => item.quantity > 0);
        cartItems$.next([...this.items]);
    }

    remove(productId: string): void {
        this.items = this.items.filter(item => item.productId !== productId);
        cartItems$.next([...this.items]);
    }

    clear(): void {
        this.items = [];
        cartItems$.next([...this.items]);
    }
}

export const CART_SERVICE = new CartService();