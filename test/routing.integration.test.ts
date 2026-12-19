import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Интеграционный тест роутинга (эпик routing-rework → routing-tests-and-docs):
// регистрация роутов → навигация → смена страницы → destroy → «назад».
// В отличие от юнит-спеков (appRouteCollector/appRouteRender/appRouteDestroy)
// здесь используются НАСТОЯЩИЕ кастомные элементы страниц и настоящий DOM:
// проверяется сквозное поведение SHOW/HIDDEN, а не отдельный механизм.
//
// Инфраструктура как в appRouteRender.unit.test.ts: libs фиксируют
// window/document при загрузке модуля, поэтому jsdom и require — внутри
// before(), с сбросом кэша цепочки модулей и восстановлением globals в after().
describe('routing integration', () => {

    let QSI_APP_ROOT_AppRoute: any;
    let REGISTER_ROUTES: any;
    let ROUTE: any;
    let makeRoute: any;
    let setBrowserRoutingMode: any;
    let BROWSER_ROUTING: any;
    let getOption: any;

    let previousGlobals: Record<string, any> = {};

    before(() => {
        const keys = ['window', 'document', 'HTMLElement', 'customElements', 'Node', 'Element'];
        for (const key of keys) {
            previousGlobals[key] = (globalThis as any)[key];
        }

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {url: 'http://localhost/'});

        (globalThis as any).window = dom.window;
        (globalThis as any).document = dom.window.document;
        (globalThis as any).HTMLElement = dom.window.HTMLElement;
        (globalThis as any).customElements = dom.window.customElements;
        (globalThis as any).Node = dom.window.Node;
        (globalThis as any).Element = dom.window.Element;

        // Сбрасываем кэш цепочки, чтобы модули зафиксировали НАШ jsdom-объект
        // window (BROWSER_PATH — синглтон, привязанный к окну на момент загрузки).
        const chain = [
            '../libs/elements/rootElements/appRoute',
            '../libs/elements/routing/BrowserPath',
            '../libs/env/browserVariables',
            '../libs/elements/registrator/registrator',
            '../libs/elements/registrator/registerRootElements',
            '../libs/elements/rootElements/RootHtmlElement',
            '../libs/elements/rootElements/appText',
            '../libs/elements/rootElements/qsiBind',
            '../libs/elements/rootElements/appSubRoute',
            '../libs/elements/rootElements/managers/RenderManager',
            '../libs/elements/rootElements/managers/APP_TAG_NAME',
        ];
        for (const p of chain) {
            delete require.cache[require.resolve(p)];
        }

        const appRoute = require('../libs/elements/rootElements/appRoute');
        QSI_APP_ROOT_AppRoute = appRoute.QSI_APP_ROOT_AppRoute;
        REGISTER_ROUTES = appRoute.REGISTER_ROUTES;
        ROUTE = appRoute.ROUTE;
        makeRoute = appRoute.makeRoute;
        setBrowserRoutingMode = appRoute.setBrowserRoutingMode;
        BROWSER_ROUTING = appRoute.BROWSER_ROUTING;
        getOption = require('../libs/elements/registrator/registrator').getOption;
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    it('SHOW: регистрация → навигация → destroy → «назад» (popstate)', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);

        // Настоящие кастомные элементы страниц со spy на onDestroy
        let destroyA = 0;
        let destroyB = 0;
        class PageA {
            constructor(readonly root: any) {
            }

            onDestroy(): void {
                destroyA++;
            }
        }

        class PageB {
            constructor(readonly root: any) {
            }

            onDestroy(): void {
                destroyB++;
            }
        }

        const optionA = getOption(PageA, 'int-page-a', '<div>page a</div>');
        const optionB = getOption(PageB, 'int-page-b', '<div>page b</div>');
        // registerElements() обычно проставляет qsi_app_tag_name сам, но он
        // асинхронный (runWhenDocumentReady) — проставляем синхронно, как он это делает.
        optionA.element.qsi_app_tag_name = 'int-page-a';
        optionB.element.qsi_app_tag_name = 'int-page-b';
        customElements.define('int-page-a', optionA.target);
        customElements.define('int-page-b', optionB.target);

        REGISTER_ROUTES('first', [
            makeRoute('first', '/first', optionA.element),
            makeRoute('second', '/second', optionB.element),
        ]);

        const root: any = document.createElement('div');
        const instance = new QSI_APP_ROOT_AppRoute(root);
        instance.onInit();

        // Первичный рендер дефолтной страницы + URL синхронизирован
        expect(root.innerHTML).to.contain('int-page-a');
        expect(window.location.pathname).to.equal('/first');
        expect(destroyA).to.equal(0);

        // Программная навигация: URL обновился, страница сменилась,
        // предыдущая уничтожена ровно один раз
        ROUTE().SHOW_PAGE('second');
        expect(window.location.pathname).to.equal('/second');
        expect(root.innerHTML).to.contain('int-page-b');
        expect(destroyA).to.equal(1);
        expect(destroyB).to.equal(0);

        // Кнопка «назад»: popstate → setHistory → смена страницы
        window.history.pushState({}, '', '/first');
        window.dispatchEvent(new window.PopStateEvent('popstate'));
        expect(root.innerHTML).to.contain('int-page-a');
        expect(destroyB).to.equal(1);

        instance.onDestroy();
    });

    it('HIDDEN: навигация работает и не трогает history', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);

        // Маршруты уже зарегистрированы SHOW-тестом (тесты идут в порядке
        // объявления в спеке); элементы int-page-a/int-page-b тоже.
        const pathBefore = window.location.pathname;

        const root: any = document.createElement('div');
        const instance = new QSI_APP_ROOT_AppRoute(root);
        instance.onInit();

        // Дефолтная страница отрендерена, history не тронута
        expect(root.innerHTML).to.contain('int-page-a');
        expect(window.location.pathname).to.equal(pathBefore);

        // ROUTE_COMMAND$ хранит 'second' после SHOW-теста — навигируем на 'first'
        ROUTE().SHOW_PAGE('first');
        expect(root.innerHTML).to.contain('int-page-a');

        ROUTE().SHOW_PAGE('second');
        expect(root.innerHTML).to.contain('int-page-b');
        expect(window.location.pathname).to.equal(pathBefore);

        instance.onDestroy();
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
    });
});

// Эпик subroute-hardening → таск subroute-parent-destroy:
// вложенный саброут уничтожается вместе со страницей родительского роута,
// а повторный монтаж не даёт WARNING «already exists».
describe('subroute parent destroy', () => {

    let QSI_APP_ROOT_AppRoute: any;
    let QSI_APP_ROOT_SubRoute: any;
    let REGISTER_ROUTES: any;
    let REGISTER_SUB_ROUTES: any;
    let ROUTE: any;
    let makeRoute: any;
    let setBrowserRoutingMode: any;
    let BROWSER_ROUTING: any;
    let getOption: any;

    let previousGlobals: Record<string, any> = {};

    before(() => {
        const keys = ['window', 'document', 'HTMLElement', 'customElements', 'Node', 'Element'];
        for (const key of keys) {
            previousGlobals[key] = (globalThis as any)[key];
        }

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {url: 'http://localhost/'});

        (globalThis as any).window = dom.window;
        (globalThis as any).document = dom.window.document;
        (globalThis as any).HTMLElement = dom.window.HTMLElement;
        (globalThis as any).customElements = dom.window.customElements;
        (globalThis as any).Node = dom.window.Node;
        (globalThis as any).Element = dom.window.Element;

        // Сбрасываем кэш цепочки: static names и subRoutesRegistry —
        // module-level синглтоны, каждый кейс стартует с чистого состояния.
        const chain = [
            '../libs/elements/rootElements/appRoute',
            '../libs/elements/routing/BrowserPath',
            '../libs/env/browserVariables',
            '../libs/elements/registrator/registrator',
            '../libs/elements/registrator/registerRootElements',
            '../libs/elements/rootElements/RootHtmlElement',
            '../libs/elements/rootElements/appText',
            '../libs/elements/rootElements/qsiBind',
            '../libs/elements/rootElements/appSubRoute',
            '../libs/elements/rootElements/managers/RenderManager',
            '../libs/elements/rootElements/managers/APP_TAG_NAME',
        ];
        for (const p of chain) {
            delete require.cache[require.resolve(p)];
        }

        const appRoute = require('../libs/elements/rootElements/appRoute');
        QSI_APP_ROOT_AppRoute = appRoute.QSI_APP_ROOT_AppRoute;
        REGISTER_ROUTES = appRoute.REGISTER_ROUTES;
        ROUTE = appRoute.ROUTE;
        makeRoute = appRoute.makeRoute;
        setBrowserRoutingMode = appRoute.setBrowserRoutingMode;
        BROWSER_ROUTING = appRoute.BROWSER_ROUTING;

        const appSubRoute = require('../libs/elements/rootElements/appSubRoute');
        QSI_APP_ROOT_SubRoute = appSubRoute.QSI_APP_ROOT_SubRoute;
        REGISTER_SUB_ROUTES = appSubRoute.REGISTER_SUB_ROUTES;

        getOption = require('../libs/elements/registrator/registrator').getOption;
    });

    it('вложенный саброут уничтожается при замене страницы роута; remont без WARNING', () => {
        // HIDDEN: не мешаемся к history, проверяем только destroy-механику
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);

        REGISTER_SUB_ROUTES({
            name: 'spd-sr',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'spd-sr-page-a'}},
                {name: 'second', page: {qsi_app_tag_name: 'spd-sr-page-b'}},
            ],
        });

        // ВСЕ кастомные элементы определяем ДО первой записи innerHTML —
        // define в jsdom синхронный, upgrade произойдёт сразу при вставке.
        const subRouteOption = getOption(QSI_APP_ROOT_SubRoute, 'qsi-subroute', '');
        customElements.define('qsi-subroute', subRouteOption.target);

        class SrPageA {
            constructor(readonly root: any) {
            }
        }

        class SrPageB {
            constructor(readonly root: any) {
            }
        }

        const srOptionA = getOption(SrPageA, 'spd-sr-page-a', '<div>sr a</div>');
        const srOptionB = getOption(SrPageB, 'spd-sr-page-b', '<div>sr b</div>');
        customElements.define('spd-sr-page-a', srOptionA.target);
        customElements.define('spd-sr-page-b', srOptionB.target);

        let destroyA = 0;

        class PageA {
            constructor(readonly root: any) {
            }

            onDestroy(): void {
                destroyA++;
            }
        }

        class PageB {
            constructor(readonly root: any) {
            }
        }

        const optionA = getOption(PageA, 'spd-page-a', '<qsi-subroute name="spd-sr"></qsi-subroute>');
        const optionB = getOption(PageB, 'spd-page-b', '<div>page b</div>');
        // registerElements() проставляет qsi_app_tag_name асинхронно —
        // проставляем синхронно, как он это делает.
        optionA.element.qsi_app_tag_name = 'spd-page-a';
        optionB.element.qsi_app_tag_name = 'spd-page-b';
        customElements.define('spd-page-a', optionA.target);
        customElements.define('spd-page-b', optionB.target);

        REGISTER_ROUTES('spd-first', [
            makeRoute('spd-first', '/spd-first', optionA.element),
            makeRoute('spd-second', '/spd-second', optionB.element),
        ]);

        // Корень обязан быть подключён к document.body — иначе
        // connectedCallback не срабатывает на detached-дереве.
        const root: any = document.createElement('div');
        document.body.appendChild(root);
        const instance = new QSI_APP_ROOT_AppRoute(root);
        instance.onInit();

        // Страница A смонтирована, onInit саброута запушил имя в static names
        expect(root.innerHTML).to.contain('spd-page-a');
        const subEl: any = root.querySelector('qsi-subroute');
        expect(subEl).to.not.equal(null);
        const subCmt = subEl.ahe_cmt;
        expect(QSI_APP_ROOT_SubRoute.names).to.include('spd-sr');
        expect(subCmt.registered.subRoute).to.equal(subCmt);

        // Spy на WARNING: log() пишет через console.log
        const logs: string[] = [];
        const origLog = console.log;
        const origWarn = console.warn;
        console.log = (...args: any[]) => {
            logs.push(args.join(' '));
        };
        console.warn = (...args: any[]) => {
            logs.push(args.join(' '));
        };

        try {
            // Заменяем страницу A на B: setRoute уничтожает страницу A,
            // рекурсивный destroyElement разносит уничтожение по саброуту
            ROUTE().SHOW_PAGE('spd-second');
            expect(root.innerHTML).to.contain('spd-page-b');
            expect(destroyA).to.equal(1);
            expect(QSI_APP_ROOT_SubRoute.names).to.not.include('spd-sr');
            expect(subCmt.registered.subRoute).to.equal(null);

            // Возвращаемся на страницу A: повторный монтаж саброута
            // не должен дать WARNING «already exists»
            ROUTE().SHOW_PAGE('spd-first');
            expect(root.innerHTML).to.contain('spd-page-a');
            expect(QSI_APP_ROOT_SubRoute.names).to.deep.equal(['spd-sr']);
            expect(logs.filter(w => w.includes('already exists'))).to.deep.equal([]);
        } finally {
            console.log = origLog;
            console.warn = origWarn;
        }

        instance.onDestroy();
        document.body.removeChild(root);
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });
});