import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в appRouteRender.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей, восстановление globals в after().
describe('appRoute destroy previous page', () => {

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
        // window (по образцу appRouteRender.unit.test.ts).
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

    it('setRoute() явно уничтожает предыдущую страницу до замены innerHTML', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);

        const pageA = {qsi_app_tag_name: 'page-a'};
        const pageB = {qsi_app_tag_name: 'page-b'};

        REGISTER_ROUTES('first', [
            makeRoute('first', '/first', pageA),
            makeRoute('second', '/second', pageB),
        ]);

        // Фейковый root: firstElementChild отдаёт «предыдущую страницу»
        // только после первого рендера; порядок событий записывается в events.
        const events: string[] = [];
        let destroyCalls = 0;
        const previousPage: any = {
            destroyElement: () => {
                destroyCalls++;
                events.push('destroy');
            },
        };
        const root: any = {
            get firstElementChild() {
                return root._hasPage ? previousPage : null;
            },
            get innerHTML() {
                return root._html ?? '';
            },
            set innerHTML(value: string) {
                root._html = value;
                root._hasPage = true;
                events.push('innerHTML');
            },
        };

        const instance = new QSI_APP_ROOT_AppRoute(root);
        instance.onInit();

        // Первичный рендер: предыдущей страницы нет — destroy не вызывался
        expect(destroyCalls).to.equal(0);
        expect(events).to.deep.equal(['innerHTML']);

        ROUTE().SHOW_PAGE('second');

        // destroy вызван ровно один раз и строго до замены innerHTML
        expect(destroyCalls).to.equal(1);
        expect(events).to.deep.equal(['innerHTML', 'destroy', 'innerHTML']);

        instance.onDestroy();
    });

    it('реальный DOM: onDestroy страницы вызван ровно один раз при смене роута', () => {
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);

        let destroyCount = 0;
        class PageA {
            constructor(readonly root: any) {
            }

            onDestroy(): void {
                destroyCount++;
            }
        }

        // Регистрируем настоящий кастомный элемент страницы (как это делает
        // registerElements, но без runWhenDocumentReady — синхронно).
        const option = getOption(PageA, 'page-a-destroy', '<div>page a</div>');
        customElements.define('page-a-destroy', option.target);

        const pageA = {qsi_app_tag_name: 'page-a-destroy'};
        const pageB = {qsi_app_tag_name: 'page-b-destroy'};

        REGISTER_ROUTES('first', [
            makeRoute('first', '/first', pageA),
            makeRoute('second', '/second', pageB),
        ]);

        const root: any = document.createElement('div');
        const instance = new QSI_APP_ROOT_AppRoute(root);
        instance.onInit();

        // Страница отрендерена и подключена к DOM
        expect(root.innerHTML).to.contain('page-a-destroy');
        expect(destroyCount).to.equal(0);

        ROUTE().SHOW_PAGE('second');

        // onDestroy вызван ровно один раз: явно из setRoute(), а эхо-вызов
        // disconnectedCallback при удалении элемента подавлен предохранителем
        expect(destroyCount).to.equal(1);
        expect(root.innerHTML).to.contain('page-b-destroy');

        instance.onDestroy();
    });
});