export interface IBrand {
    name: string;
    index: number;
    tagline: string;
    colorA: string;
    colorB: string;
}

export interface IPerfume {
    id: string;
    brand: string;
    brandIndex: number;
    name: string;
    description: string;
    volume: string;
    concentration: string;
    gender: string;
    topNotes: string;
    heartNotes: string;
    baseNotes: string;
    price: number;
    colorA: string;
    colorB: string;
}

export interface ICartItem {
    perfumeId: string;
    quantity: number;
}