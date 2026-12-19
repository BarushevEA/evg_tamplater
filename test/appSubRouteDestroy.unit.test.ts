import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в appRouteDestroy.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей, восстановление globals в after().
describe('appSubRoute destroy previous page', () => {

    let QSI_APP_ROOT_SubRoute: any;
    let REGISTER_SUB_ROUTES: any;
    let SUB_ROUTE: any;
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
        // window (по образцу appRouteDestroy.unit.test.ts).
        const chain = [
            '../libs/elements/rootElements/appSubRoute',
            '../libs/elements/registrator/registrator',
            '../libs/elements/rootElements/RootHtmlElement',
            '../libs/elements/rootElements/appText',
            '../libs/elements/rootElements/qsiBind',
            '../libs/elements/rootElements/managers/RenderManager',
            '../libs/elements/rootElements/managers/APP_TAG_NAME',
            '../libs/env/browserVariables',
        ];
        for (const p of chain) {
            delete require.cache[require.resolve(p)];
        }

        const appSubRoute = require('../libs/elements/rootElements/appSubRoute');
        QSI_APP_ROOT_SubRoute = appSubRoute.QSI_APP_ROOT_SubRoute;
        REGISTER_SUB_ROUTES = appSubRoute.REGISTER_SUB_ROUTES;
        SUB_ROUTE = appSubRoute.SUB_ROUTE;
        getOption = require('../libs/elements/registrator/registrator').getOption;
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    it('setPage() явно уничтожает предыдущую страницу до замены innerHTML', () => {
        REGISTER_SUB_ROUTES({
            name: 'sr-destroy',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'page-a'}},
                {name: 'second', page: {qsi_app_tag_name: 'page-b'}},
            ],
        });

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
            getAttribute(name: string) {
                return name === 'name' ? 'sr-destroy' : null;
            },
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

        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        // Первичный рендер: предыдущей страницы нет — destroy не вызывался
        expect(destroyCalls).to.equal(0);
        expect(events).to.deep.equal(['innerHTML']);

        SUB_ROUTE('sr-destroy').SHOW_PAGE('second');

        // destroy вызван ровно один раз и строго до замены innerHTML
        expect(destroyCalls).to.equal(1);
        expect(events).to.deep.equal(['innerHTML', 'destroy', 'innerHTML']);

        instance.onDestroy();
    });

    it('реальный DOM: onDestroy страницы вызван ровно один раз при смене страницы сабрута', () => {
        REGISTER_SUB_ROUTES({
            name: 'sr-destroy',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'page-a-destroy-sr'}},
                {name: 'second', page: {qsi_app_tag_name: 'page-b-destroy-sr'}},
            ],
        });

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
        const option = getOption(PageA, 'page-a-destroy-sr', '<div>page a</div>');
        customElements.define('page-a-destroy-sr', option.target);

        const root: any = document.createElement('div');
        root.setAttribute('name', 'sr-destroy');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        // Страница отрендерена и подключена к DOM
        expect(root.innerHTML).to.contain('page-a-destroy-sr');
        expect(destroyCount).to.equal(0);

        SUB_ROUTE('sr-destroy').SHOW_PAGE('second');

        // onDestroy вызван ровно один раз: явно из setPage(), а эхо-вызов
        // disconnectedCallback при удалении элемента подавлен предохранителем
        expect(destroyCount).to.equal(1);
        expect(root.innerHTML).to.contain('page-b-destroy-sr');

        instance.onDestroy();
    });
});