import {Observable} from "../../../../../libs/Observables";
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
            const perfume = CATALOG_SERVICE.getById(this.items[i].perfumeId);
            if (perfume) total += perfume.price * this.items[i].quantity;
        }
        return total;
    }

    add(perfumeId: string): void {
        const existing = this.items.find(item => item.perfumeId === perfumeId);
        if (existing) {
            this.items = this.items.map(item => {
                if (item.perfumeId !== perfumeId) return item;
                return {perfumeId: item.perfumeId, quantity: item.quantity + 1};
            });
        } else {
            this.items = [...this.items, {perfumeId: perfumeId, quantity: 1}];
        }
        cartItems$.next([...this.items]);
    }

    changeQuantity(perfumeId: string, delta: number): void {
        this.items = this.items.map(item => {
            if (item.perfumeId !== perfumeId) return item;
            return {perfumeId: item.perfumeId, quantity: item.quantity + delta};
        }).filter(item => item.quantity > 0);
        cartItems$.next([...this.items]);
    }

    remove(perfumeId: string): void {
        this.items = this.items.filter(item => item.perfumeId !== perfumeId);
        cartItems$.next([...this.items]);
    }

    clear(): void {
        this.items = [];
        cartItems$.next([...this.items]);
    }
}

export const CART_SERVICE = new CartService();