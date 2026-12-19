import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в appRouteRender.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей, восстановление globals в after().
// Покрывает новую синхронизацию history для сабрутов (appSubRoute.ts).
describe('appSubRoute browser history sync', () => {

    let QSI_APP_ROOT_SubRoute: any;
    let REGISTER_SUB_ROUTES: any;
    let SUB_ROUTE: any;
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

        // Сбрасываем кэш цепочки, чтобы модули зафиксировали НАШ jsdom-объект window.
        const chain = [
            '../libs/elements/rootElements/appSubRoute',
            '../libs/elements/rootElements/appRoute',
            '../libs/elements/routing/BrowserPath',
            '../libs/env/browserVariables',
            '../libs/elements/registrator/registrator',
            '../libs/elements/rootElements/RootHtmlElement',
            '../libs/elements/rootElements/appText',
            '../libs/elements/rootElements/qsiBind',
            '../libs/elements/rootElements/managers/RenderManager',
            '../libs/elements/rootElements/managers/APP_TAG_NAME',
        ];
        for (const p of chain) {
            delete require.cache[require.resolve(p)];
        }

        const appSubRoute = require('../libs/elements/rootElements/appSubRoute');
        QSI_APP_ROOT_SubRoute = appSubRoute.QSI_APP_ROOT_SubRoute;
        REGISTER_SUB_ROUTES = appSubRoute.REGISTER_SUB_ROUTES;
        SUB_ROUTE = appSubRoute.SUB_ROUTE;

        const appRoute = require('../libs/elements/rootElements/appRoute');
        setBrowserRoutingMode = appRoute.setBrowserRoutingMode;
        BROWSER_ROUTING = appRoute.BROWSER_ROUTING;
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    function createStubRoot(name: string) {
        const root: any = {
            getAttribute(attr: string) {
                return attr === 'name' ? name : null;
            },
            get firstElementChild(): any {
                return null;
            },
            get innerHTML(): any {
                return root._html ?? '';
            },
            set innerHTML(value: string) {
                root._html = value;
            },
        };
        return root;
    }

    function registerHistorySubRoute() {
        REGISTER_SUB_ROUTES({
            name: 'sr-history',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'history-a'}},
                {name: 'second', page: {qsi_app_tag_name: 'history-b'}},
            ],
        });
    }

    // jsdom-окно одно на весь describe — нормализуем pathname перед каждым тестом,
    // иначе путь от предыдущего теста протечёт в следующий.
    function resetPath() {
        (globalThis as any).window.history.pushState({}, '', '/');
    }

    it('SHOW: SHOW_PAGE пишет страницу в pathname (цепочка /<имя>/<страница>)', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
        registerHistorySubRoute();
        resetPath();

        const root = createStubRoot('sr-history');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        // Стартовый рендер дефолтной страницы при pathname '/' — звено сабрута
        // в пути ещё нет, поэтому оно дописывается в конец.
        expect((globalThis as any).window.location.pathname).to.equal('/sr-history/first');
        expect(root.innerHTML).to.contain('history-a');

        SUB_ROUTE('sr-history').SHOW_PAGE('second');

        expect((globalThis as any).window.location.pathname).to.equal('/sr-history/second');
        expect(root.innerHTML).to.contain('history-b');

        instance.onDestroy();
    });

    it('popstate: возврат по истории восстанавливает страницу сабрута', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
        registerHistorySubRoute();
        resetPath();

        const root = createStubRoot('sr-history');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        SUB_ROUTE('sr-history').SHOW_PAGE('second');
        expect((globalThis as any).window.location.pathname).to.equal('/sr-history/second');

        // Симулируем навигацию назад: меняем pathname и синхронно диспатчим
        // popstate — BrowserPath ловит его и эхом зовёт подписчиков.
        (globalThis as any).window.history.pushState({}, '', '/sr-history/first');
        (globalThis as any).window.dispatchEvent(new (globalThis as any).window.PopStateEvent('popstate'));

        expect((globalThis as any).window.location.pathname).to.equal('/sr-history/first');
        expect(root.innerHTML).to.contain('history-a');

        instance.onDestroy();
    });

    it('SHOW: эхо popstate подавляется — setPage выполняется один раз за навигацию', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
        registerHistorySubRoute();
        resetPath();

        const root = createStubRoot('sr-history');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        // Считаем вызовы setPage: BROWSER_PATH.set() синхронно дёргает popState(),
        // который эхом возвращается в setHistory() — без предохранителя здесь
        // было бы два прохода.
        let setPageCalls = 0;
        const originalSetPage = instance.setPage.bind(instance);
        instance.setPage = (pageName: string) => {
            setPageCalls++;
            originalSetPage(pageName);
        };

        SUB_ROUTE('sr-history').SHOW_PAGE('second');

        expect(setPageCalls).to.equal(1);
        expect((globalThis as any).window.location.pathname).to.equal('/sr-history/second');

        instance.onDestroy();
    });

    it('HIDDEN: навигация не трогает pathname (регрессионная защита)', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);
        registerHistorySubRoute();
        resetPath();

        const root = createStubRoot('sr-history');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        const pathBefore = (globalThis as any).window.location.pathname;
        expect(root.innerHTML).to.contain('history-a');

        SUB_ROUTE('sr-history').SHOW_PAGE('second');

        // Страница сменилась, но history не тронута
        expect(root.innerHTML).to.contain('history-b');
        expect((globalThis as any).window.location.pathname).to.equal(pathBefore);

        instance.onDestroy();
        setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
    });
});