export interface ICategory {
    id: string;
    name: string;
    icon?: string;
}

export interface IProduct {
    id: string;
    name: string;
    category: string;
    price: number;
    description: string;
    image?: string;
    stock: number;
    rating?: number;
}

export interface ICartItem {
    productId: string;
    quantity: number;
}

export type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";

export interface IOrder {
    id: string;
    date: string;
    items: ICartItem[];
    total: number;
    status: OrderStatus;
    userId?: string;
}

export interface IUser {
    id: string;
    username: string;
    email: string;
    password: string;
    role: 'customer' | 'admin';
}
