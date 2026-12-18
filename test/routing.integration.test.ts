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