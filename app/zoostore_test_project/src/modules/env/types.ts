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

export interface IUser {
    id: string;
    username: string;
    email: string;
    role: 'customer' | 'admin';
}
