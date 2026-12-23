import {ICategory, IOrder, IProduct, IUser} from "./types";

export const CATEGORIES: ICategory[] = [
    {id: "dog-food", name: "Корма для собак", icon: "🐕"},
    {id: "cat-toys", name: "Игрушки для кошек", icon: "🐱"},
    {id: "aquarium", name: "Товары для аквариума", icon: "🐠"},
    {id: "birds", name: "Товары для птиц", icon: "🦜"},
    {id: "rodents", name: "Товары для грызунов", icon: "🐹"},
];

// Self-contained data-URI SVG placeholder, following the proven
// perfume_store pattern (env/visuals.ts makeBottleImage): qsi-src sets
// img.src verbatim (libs rootUtils changeSource), so a data URI needs no
// asset file and no build-pipeline change — the build only copies
// css/assets/fonts (templateHandler.js:11-13).
const CATEGORY_VISUALS: Record<string, {icon: string, colorA: string, colorB: string}> = {
    "dog-food": {icon: "🐕", colorA: "#f59e0b", colorB: "#92400e"},
    "cat-toys": {icon: "🐱", colorA: "#ec4899", colorB: "#9d174d"},
    "aquarium": {icon: "🐠", colorA: "#38bdf8", colorB: "#075985"},
    "birds": {icon: "🦜", colorA: "#34d399", colorB: "#065f46"},
    "rodents": {icon: "🐹", colorA: "#a78bfa", colorB: "#5b21b6"},
};

const makeProductImage = (category: string, name: string): string => {
    const visual = CATEGORY_VISUALS[category] ?? {icon: "🐾", colorA: "#94a3b8", colorB: "#334155"};
    const initial = name.charAt(0).toUpperCase();
    const svg =
        `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'>` +
        `<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>` +
        `<stop offset='0' stop-color='${visual.colorA}'/><stop offset='1' stop-color='${visual.colorB}'/>` +
        `</linearGradient></defs>` +
        `<rect width='200' height='200' rx='16' fill='url(#bg)'/>` +
        `<circle cx='100' cy='100' r='62' fill='rgba(255,255,255,0.12)'/>` +
        `<text x='100' y='108' text-anchor='middle' font-size='56'>${visual.icon}</text>` +
        `<text x='100' y='168' text-anchor='middle' font-family='Georgia,serif' font-size='20' font-weight='bold' fill='#ffffff'>${initial}</text>` +
        `</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const mk = (id: string, name: string, category: string, price: number, description: string, stock: number, rating: number): IProduct => {
    return {
        id: id,
        name: name,
        category: category,
        price: price,
        description: description,
        image: makeProductImage(category, name),
        stock: stock,
        rating: rating,
    };
};

export const PRODUCTS: IProduct[] = [
    // Корма для собак
    mk("dog_1", "Сухой корм Super Premium для взрослых собак", "dog-food", 2450, "Сбалансированный корм с курицей и рисом для взрослых собак всех пород. Упаковка 12 кг.", 15, 5),
    mk("dog_2", "Влажный корм с говядиной для собак мелких пород", "dog-food", 680, "Полнорационный влажный корм в паучах. Говядина в соусе. Упаковка 12 шт по 100 г.", 28, 4),
    mk("dog_3", "Лакомство мясное для дрессировки", "dog-food", 390, "Мягкие мясные лакомства из индейки. Подходит для дрессировки. Упаковка 100 г.", 42, 3),
    
    // Игрушки для кошек
    mk("cat_1", "Комплект игрушек-мышек", "cat-toys", 520, "Набор из 5 мягких игрушек-мышек с кошачьей мятой. Разные размеры и цвета.", 35, 5),
    mk("cat_2", "Лазерная дразнилка со сменными насадками", "cat-toys", 1290, "Дразнилка со сменной перьевой насадкой и автоматической лазерной указкой.", 18, 4),
    mk("cat_3", "Когтеточка-домик картонная", "cat-toys", 2890, "Двухуровневый комплекс с лежанкой, когтеточкой и домиком из картона.", 8, 2),
    
    // Товары для аквариума
    mk("aqua_1", "Аквариум жидкий для пресноводных рыб", "aquarium", 780, "Бактериальный препарат для биологической очистки воды. Флакон 250 мл.", 31, 5),
    mk("aqua_2", "Грунт декоративный цветной", "aquarium", 950, "Окатанный грунт для аквариума. Фракция 3-5 мм. Упаковка 3 кг.", 22, 4),
    mk("aqua_3", "Фильтр внутренний с модульной системой", "aquarium", 3450, "Внутренний фильтр производительностью до 500 л/ч. Для аквариумов от 60 л.", 12, 3),
    mk("aqua_4", "Термометр аквариумный жидкостный", "aquarium", 540, "Стеклянный термометр с присоской. Диапазон от 0 до 40°C.", 45, 5),
    
    // Товары для птиц
    mk("bird_1", "Корм зерновой для попугаев", "birds", 620, "Смесь зерновая для средних попугаев. Включает семечки подсолнечника, просо, канареечник. Упаковка 1 кг.", 27, 4),
    mk("bird_2", "Клетка металлическая с аксессуарами", "birds", 4250, "Просторная клетка с лотком, двумя кормушками и жёрдочками. Высота 60 см.", 9, 3),
    
    // Товары для грызунов
    mk("rodent_1", "Корм полный для хомяков", "rodents", 580, "Сухой гранулированный корм для взрослых хомяков. Сбалансирован по витаминам. Упаковка 500 г.", 38, 5),
    mk("rodent_2", "Колесо беговое пластиковое", "rodents", 890, "Тихое беговое колесо диаметром 25 см с подшипниками. Для хомяков и мелких крыс.", 24, 4),
];

// Demo credentials (for local/demo use only — not real passwords):
//   Администратор  / password1
//   Анна Петрова   / password1
//   Иван Сидоров   / password1
export const USERS: IUser[] = [
    {id: "admin1", username: "Администратор", email: "admin@zoostore.ru", password: "password1", role: "admin"},
    {id: "user1", username: "Анна Петрова", email: "anna.petrova@mail.ru", password: "password1", role: "customer"},
    {id: "user2", username: "Иван Сидоров", email: "ivan.sidorov@gmail.com", password: "password1", role: "customer"},
];

// Seed orders so the orders page / getOrdersByUser can be demoed before
// checkout is wired (Step 19). Totals match the current PRODUCTS prices:
//   order_seed_1: dog_1 2450*1 + cat_1 520*2 = 3490
//   order_seed_2: aqua_3 3450*1 + bird_1 620*1 = 4070
//   order_seed_3 (guest, no userId): dog_2 680*2 + cat_3 2890*1 = 4250
export const ORDERS: IOrder[] = [
    {
        id: "order_seed_1",
        date: "2026-12-20T10:15:00.000Z",
        items: [
            {productId: "dog_1", quantity: 1},
            {productId: "cat_1", quantity: 2},
        ],
        total: 3490,
        status: "shipped",
        userId: "user1",
    },
    {
        id: "order_seed_2",
        date: "2026-12-22T14:40:00.000Z",
        items: [
            {productId: "aqua_3", quantity: 1},
            {productId: "bird_1", quantity: 1},
        ],
        total: 4070,
        status: "new",
        userId: "user2",
    },
    {
        id: "order_seed_3",
        date: "2026-12-23T09:05:00.000Z",
        items: [
            {productId: "dog_2", quantity: 2},
            {productId: "cat_3", quantity: 1},
        ],
        total: 4250,
        status: "processing",
    },
];