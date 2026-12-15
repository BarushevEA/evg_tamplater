import {IPerfume} from "./types";

export const formatPrice = (price: number): string => {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " \u20BD";
};

export const makeBottleImage = (p: IPerfume): string => {
    const initial = p.name.charAt(0).toUpperCase();
    const svg =
        `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'>` +
        `<defs>` +
        `<linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>` +
        `<stop offset='0' stop-color='${p.colorA}'/>` +
        `<stop offset='1' stop-color='${p.colorB}'/>` +
        `</linearGradient>` +
        `</defs>` +
        `<rect width='200' height='200' rx='16' fill='url(#bg)'/>` +
        `<circle cx='100' cy='82' r='60' fill='rgba(255,255,255,0.10)'/>` +
        `<rect x='87' y='26' width='26' height='15' rx='4' fill='rgba(255,255,255,0.92)'/>` +
        `<rect x='94' y='41' width='12' height='11' fill='rgba(255,255,255,0.78)'/>` +
        `<path d='M72 60 Q72 52 80 52 L120 52 Q128 52 128 60 L128 162 Q128 176 114 176 L86 176 Q72 176 72 162 Z' fill='rgba(255,255,255,0.20)' stroke='rgba(255,255,255,0.60)' stroke-width='2'/>` +
        `<path d='M78 106 L122 106 L122 160 Q122 170 112 170 L88 170 Q78 170 78 160 Z' fill='rgba(255,255,255,0.34)'/>` +
        `<rect x='80' y='110' width='40' height='40' rx='5' fill='rgba(255,255,255,0.92)'/>` +
        `<text x='100' y='137' text-anchor='middle' font-family='Georgia,serif' font-size='24' font-weight='bold' fill='${p.colorB}'>${initial}</text>` +
        `</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};