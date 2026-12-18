import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в appRouteCollector.unit.test.ts: libs фиксируют
// window/document при загрузке модуля, а mocha грузит все спеки в один процесс.
// Нюанс: модуль appRoute (и его зависимости) мог уже закешироваться другим
// спектом с чужим jsdom-окном (база about:blank ломает pushState), поэтому
// перед require сбрасываем кэш цепочки модулей — по образцу Utils.unit.test.ts.
describe('appRoute double render', () => {

    let QSI_APP_ROOT_AppRoute: any;
    let REGISTER_ROUTES: any;
    let ROUTE: any;
    let makeRoute: any;
    let setBrowserRoutingMode: any;
    let BROWSER_ROUTING: any;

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

        // Сбрасываем кэш цепочки, чтобы модули загрузились заново и зафиксировали
        // НАШ jsdom-объект window (иначе BROWSER_PATH останется привязан к окну
        // предыдущего спекта и pushState упадёт с SecurityError).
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
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    // setRoute() пишет только root.innerHTML — считаем рендеры через сеттер,
    // настоящий DOM для этого не нужен.
    function makeCountingRoot(): { root: any; renders: () => number; html: () => string } {
        let count = 0;
        const root: any = {};
        Object.defineProperty(root, 'innerHTML', {
            get: () => root._html ?? '',
            set: (value: string) => {
                root._html = value;
                count++;
            },
            configurable: true,
        });
        return {root, renders: () => count, html: () => root._html ?? ''};
    }

    it('SHOW: программная навигация рендерит страницу ровно один раз', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);

        const pageA = {qsi_app_tag_name: 'page-a'};
        const pageB = {qsi_app_tag_name: 'page-b'};

        REGISTER_ROUTES('first', [
            makeRoute('first', '/first', pageA),
            makeRoute('second', '/second', pageB),
        ]);

        const counting = makeCountingRoot();
        const instance = new QSI_APP_ROOT_AppRoute(counting.root);
        instance.onInit();

        // Первичный рендер дефолтной страницы — ровно один
        // (без предохранителя здесь было бы два: setCommand + эхо popState)
        expect(counting.renders()).to.equal(1);
        expect(counting.html()).to.contain('page-a');

        // Навигация — ровно один дополнительный рендер
        ROUTE().SHOW_PAGE('second');
        expect(counting.renders()).to.equal(2);
        expect(counting.html()).to.contain('page-b');

        instance.onDestroy();
    });

    it('HIDDEN: навигация рендерит один раз и не трогает history', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);

        const counting = makeCountingRoot();
        const instance = new QSI_APP_ROOT_AppRoute(counting.root);
        instance.onInit();

        const pathBefore = (globalThis as any).window.location.pathname;
        expect(counting.renders()).to.equal(1);

        // После SHOW-теста ROUTE_COMMAND$ хранит 'second', поэтому навигируем на 'first'
        ROUTE().SHOW_PAGE('first');
        expect(counting.renders()).to.equal(2);
        expect((globalThis as any).window.location.pathname).to.equal(pathBefore);

        instance.onDestroy();
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
    });
});
