import {Observable} from "evg_observable";
import {ICartItem, IOrder} from "../env/types";
import {ORDERS} from "../env/mockData";

export const orders$ = new Observable<IOrder[]>([...ORDERS]);

class OrdersService {
    private orders: IOrder[] = [...ORDERS];
    private nextIdSuffix: number = 1;

    getOrders(): IOrder[] {
        return this.orders;
    }

    getOrdersByUser(userId: string): IOrder[] {
        return this.orders.filter(order => order.userId === userId);
    }

    getById(id: string): IOrder | undefined {
        return this.orders.find(order => order.id === id);
    }

    createOrder(items: ICartItem[], total: number, userId?: string): IOrder {
        const order: IOrder = {
            id: `order_${Date.now()}_${this.nextIdSuffix++}`,
            date: new Date().toISOString(),
            // Snapshot: copy the items so later cart mutations do not
            // affect the stored order.
            items: items.map(item => ({productId: item.productId, quantity: item.quantity})),
            total: total,
            status: "new",
        };
        // Guest checkout: userId is optional, omit the key when absent
        // so guest orders stay distinguishable from user orders.
        if (userId !== undefined) order.userId = userId;
        this.orders = [...this.orders, order];
        orders$.next([...this.orders]);
        return order;
    }
}

export const ORDERS_SERVICE = new OrdersService();
