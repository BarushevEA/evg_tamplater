import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в appSubRouteDestroy.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей, восстановление globals в after().
describe('appSubRoute SHOW_PAGE dedupe', () => {

    let QSI_APP_ROOT_SubRoute: any;
    let REGISTER_SUB_ROUTES: any;
    let SUB_ROUTE: any;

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
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    function createStubRoot(name: string) {
        const events: string[] = [];
        let destroyCalls = 0;
        const previousPage: any = {
            destroyElement: () => {
                destroyCalls++;
                events.push('destroy');
            },
        };
        const root: any = {
            getAttribute(attr: string) {
                return attr === 'name' ? name : null;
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
        return {root, events, getDestroyCalls: () => destroyCalls};
    }

    it('повторный SHOW_PAGE с тем же именем не перерендеривает страницу', () => {
        REGISTER_SUB_ROUTES({
            name: 'sr-dedupe',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'dedupe-a'}},
                {name: 'second', page: {qsi_app_tag_name: 'dedupe-b'}},
            ],
        });

        const {root, events, getDestroyCalls} = createStubRoot('sr-dedupe');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        // Первичный рендер дефолтной страницы
        expect(events).to.deep.equal(['innerHTML']);
        const rendersAfterInit = events.length;
        const destroysAfterInit = getDestroyCalls();

        // Повторный SHOW_PAGE с тем же именем — дедупликация
        SUB_ROUTE('sr-dedupe').SHOW_PAGE('first');

        expect(events.length).to.equal(rendersAfterInit);
        expect(getDestroyCalls()).to.equal(destroysAfterInit);

        instance.onDestroy();
    });

    it('SHOW_PAGE с другим именем перерендеривает страницу', () => {
        REGISTER_SUB_ROUTES({
            name: 'sr-dedupe',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'dedupe-a'}},
                {name: 'second', page: {qsi_app_tag_name: 'dedupe-b'}},
            ],
        });

        const {root, events, getDestroyCalls} = createStubRoot('sr-dedupe');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        SUB_ROUTE('sr-dedupe').SHOW_PAGE('second');

        // Новый рендер + destroy предыдущей страницы
        expect(events).to.deep.equal(['innerHTML', 'destroy', 'innerHTML']);
        expect(getDestroyCalls()).to.equal(1);
        expect(root.innerHTML).to.contain('dedupe-b');

        instance.onDestroy();
    });

    it('SHOW_PAGE с неизвестным именем бросает ошибку', () => {
        REGISTER_SUB_ROUTES({
            name: 'sr-dedupe',
            defaultPage: 'first',
            pages: [
                {name: 'first', page: {qsi_app_tag_name: 'dedupe-a'}},
            ],
        });

        const {root} = createStubRoot('sr-dedupe');
        const instance = new QSI_APP_ROOT_SubRoute(root);
        instance.onInit();

        // setPage бросает синхронно; через SHOW_PAGE исключение перехватывается
        // цепочкой Observable и логируется, поэтому проверяем прямой вызов.
        expect(() => instance.setPage('unknown-page'))
            .to.throw('Page with name "unknown-page" not found in subroute "sr-dedupe"');

        instance.onDestroy();
    });
});