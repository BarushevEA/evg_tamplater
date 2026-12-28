import {IOrder, IUser} from "./types";

export interface ILocalizedSeedText {
    EN: string;
    UA: string;
    RU: string;
}

export interface ILocalizedCategory {
    id: string;
    name: ILocalizedSeedText;
    icon?: string;
}

export interface ILocalizedProduct {
    id: string;
    name: ILocalizedSeedText;
    category: string;
    price: number;
    description: ILocalizedSeedText;
    image?: string;
    stock: number;
    rating?: number;
}

export const CATEGORIES: ILocalizedCategory[] = [
    {id: "dog-food", name: {EN: "Dog Food", UA: "Корми для собак", RU: "Корма для собак"}, icon: "🐕"},
    {id: "cat-toys", name: {EN: "Cat Toys", UA: "Іграшки для котів", RU: "Игрушки для кошек"}, icon: "🐱"},
    {id: "aquarium", name: {EN: "Aquarium Supplies", UA: "Товари для акваріума", RU: "Товары для аквариума"}, icon: "🐠"},
    {id: "birds", name: {EN: "Bird Supplies", UA: "Товари для птахів", RU: "Товары для птиц"}, icon: "🦜"},
    {id: "rodents", name: {EN: "Rodent Supplies", UA: "Товари для гризунів", RU: "Товары для грызунов"}, icon: "🐹"},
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

const makeProductImage = (category: string, name: ILocalizedSeedText): string => {
    const visual = CATEGORY_VISUALS[category] ?? {icon: "🐾", colorA: "#94a3b8", colorB: "#334155"};
    const initial = (name.EN || name.RU).charAt(0).toUpperCase();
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

const mk = (id: string, name: ILocalizedSeedText, category: string, price: number, description: ILocalizedSeedText, stock: number, rating: number): ILocalizedProduct => {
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

export const PRODUCTS: ILocalizedProduct[] = [
    // Корма для собак
    mk("dog_1", {EN: "Super Premium Dry Food for Adult Dogs", UA: "Сухий корм Super Premium для дорослих собак", RU: "Сухой корм Super Premium для взрослых собак"}, "dog-food", 2450, {EN: "Balanced food with chicken and rice for adult dogs of all breeds. Pack of 12 kg.", UA: "Збалансований корм з куркою та рисом для дорослих собак усіх порід. Упаковка 12 кг.", RU: "Сбалансированный корм с курицей и рисом для взрослых собак всех пород. Упаковка 12 кг."}, 15, 5),
    mk("dog_2", {EN: "Wet Beef Food for Small Breed Dogs", UA: "Вологий корм з яловичиною для собак дрібних порід", RU: "Влажный корм с говядиной для собак мелких пород"}, "dog-food", 680, {EN: "Complete wet food in pouches. Beef in sauce. Pack of 12 pouches of 100 g each.", UA: "Повнораціонний вологий корм у паучах. Яловичина в соусі. Упаковка 12 шт по 100 г.", RU: "Полнорационный влажный корм в паучах. Говядина в соусе. Упаковка 12 шт по 100 г."}, 28, 4),
    mk("dog_3", {EN: "Meat Treats for Training", UA: "М'ясні ласощі для дресирування", RU: "Лакомство мясное для дрессировки"}, "dog-food", 390, {EN: "Soft turkey meat treats. Suitable for training. Pack of 100 g.", UA: "М'які м'ясні ласощі з індички. Підходить для дресирування. Упаковка 100 г.", RU: "Мягкие мясные лакомства из индейки. Подходит для дрессировки. Упаковка 100 г."}, 42, 3),
    
    // Игрушки для кошек
    mk("cat_1", {EN: "Set of Mouse Toys", UA: "Набір іграшок-мишок", RU: "Комплект игрушек-мышек"}, "cat-toys", 520, {EN: "Set of 5 soft mouse toys with catnip. Different sizes and colours.", UA: "Набір із 5 м'яких іграшок-мишок із котячою м'ятою. Різні розміри та кольори.", RU: "Набор из 5 мягких игрушек-мышек с кошачьей мятой. Разные размеры и цвета."}, 35, 5),
    mk("cat_2", {EN: "Laser Teaser with Interchangeable Attachments", UA: "Лазерна дражнилка зі змінними насадками", RU: "Лазерная дразнилка со сменными насадками"}, "cat-toys", 1290, {EN: "Teaser with an interchangeable feather attachment and an automatic laser pointer.", UA: "Дражнилка зі змінною пір'янною насадкою та автоматичною лазерною указкою.", RU: "Дразнилка со сменной перьевой насадкой и автоматической лазерной указкой."}, 18, 4),
    mk("cat_3", {EN: "Cardboard Scratching Post House", UA: "Дряпалка-будиночок картонна", RU: "Когтеточка-домик картонная"}, "cat-toys", 2890, {EN: "Two-level complex with a bed, scratching post, and cardboard house.", UA: "Дворівневий комплекс із лежаком, дряпалкою та будиночком із картону.", RU: "Двухуровневый комплекс с лежанкой, когтеточкой и домиком из картона."}, 8, 2),
    
    // Товары для аквариума
    mk("aqua_1", {EN: "Liquid Aquarium Treatment for Freshwater Fish", UA: "Рідина для акваріума для прісноводних риб", RU: "Аквариум жидкий для пресноводных рыб"}, "aquarium", 780, {EN: "Bacterial preparation for biological water purification. Bottle of 250 ml.", UA: "Бактеріальний препарат для біологічного очищення води. Флакон 250 мл.", RU: "Бактериальный препарат для биологической очистки воды. Флакон 250 мл."}, 31, 5),
    mk("aqua_2", {EN: "Decorative Coloured Substrate", UA: "Грунт декоративний кольоровий", RU: "Грунт декоративный цветной"}, "aquarium", 950, {EN: "Rounded aquarium substrate. Fraction 3-5 mm. Pack of 3 kg.", UA: "Окатаний грунт для акваріума. Фракція 3-5 мм. Упаковка 3 кг.", RU: "Окатанный грунт для аквариума. Фракция 3-5 мм. Упаковка 3 кг."}, 22, 4),
    mk("aqua_3", {EN: "Internal Filter with Modular System", UA: "Фільтр внутрішній із модульною системою", RU: "Фильтр внутренний с модульной системой"}, "aquarium", 3450, {EN: "Internal filter with a flow rate of up to 500 l/h. For aquariums from 60 l.", UA: "Внутрішній фільтр продуктивністю до 500 л/год. Для акваріумів від 60 л.", RU: "Внутренний фильтр производительностью до 500 л/ч. Для аквариумов от 60 л."}, 12, 3),
    mk("aqua_4", {EN: "Liquid Aquarium Thermometer", UA: "Термометр акваріумний рідинний", RU: "Термометр аквариумный жидкостный"}, "aquarium", 540, {EN: "Glass thermometer with a suction cup. Range from 0 to 40°C.", UA: "Скляний термометр із присоскою. Діапазон від 0 до 40°C.", RU: "Стеклянный термометр с присоской. Диапазон от 0 до 40°C."}, 45, 5),
    
    // Товары для птиц
    mk("bird_1", {EN: "Grain Feed for Parrots", UA: "Корм зерновий для папуг", RU: "Корм зерновой для попугаев"}, "birds", 620, {EN: "Grain mix for medium-sized parrots. Includes sunflower seeds, millet, and canary seed. Pack of 1 kg.", UA: "Суміш зернова для середніх папуг. Включає насіння соняшника, просо, канарник. Упаковка 1 кг.", RU: "Смесь зерновая для средних попугаев. Включает семечки подсолнечника, просо, канареечник. Упаковка 1 кг."}, 27, 4),
    mk("bird_2", {EN: "Metal Cage with Accessories", UA: "Клітка металева з аксесуарами", RU: "Клетка металлическая с аксессуарами"}, "birds", 4250, {EN: "Spacious cage with a tray, two feeders, and perches. Height 60 cm.", UA: "Простора клітка з лотком, двома годівницями та жердочками. Висота 60 см.", RU: "Просторная клетка с лотком, двумя кормушками и жёрдочками. Высота 60 см."}, 9, 3),
    
    // Товары для грызунов
    mk("rodent_1", {EN: "Complete Food for Hamsters", UA: "Повний корм для хом'яків", RU: "Корм полный для хомяков"}, "rodents", 580, {EN: "Dry granulated food for adult hamsters. Balanced in vitamins. Pack of 500 g.", UA: "Сухий гранульований корм для дорослих хом'яків. Збалансований за вітамінами. Упаковка 500 г.", RU: "Сухой гранулированный корм для взрослых хомяков. Сбалансирован по витаминам. Упаковка 500 г."}, 38, 5),
    mk("rodent_2", {EN: "Plastic Running Wheel", UA: "Колесо бігове пластикове", RU: "Колесо беговое пластиковое"}, "rodents", 890, {EN: "Quiet running wheel with a diameter of 25 cm and bearings. For hamsters and small rats.", UA: "Тихе бігове колесо діаметром 25 см із підшипниками. Для хом'яків та дрібних щурів.", RU: "Тихое беговое колесо диаметром 25 см с подшипниками. Для хомяков и мелких крыс."}, 24, 4),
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
