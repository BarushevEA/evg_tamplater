import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// libs фиксируют window/document при загрузке модуля (browserVariables.ts),
// а mocha грузит все спеки в один процесс: если поднять jsdom и сделать
// require на уровне файла, этот jsdom «приклеится» к закэшированным модулям
// и сломает другие спеки. Поэтому jsdom и require — внутри before().
describe('appRoute collector per-instance', () => {

    let QSI_APP_ROOT_AppRoute: any;
    let REGISTER_ROUTES: any;
    let ROUTE: any;
    let makeRoute: any;
    let setBrowserRoutingMode: any;
    let BROWSER_ROUTING: any;

    let previousGlobals: Record<string, any> = {};

    before(() => {
        // Сохраняем globals, чтобы after() вернул их обратно: mocha грузит
        // все спеки в один процесс, и чужие спекты зависят от своих globals.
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

    it('onDestroy() одного экземпляра не отписывает подписки другого', () => {
        // HIDDEN — чтобы setCommand не трогал history и не было
        // повторного прохода через popstate (двойной рендер — отдельный таск).
        setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);

        const pageA = {qsi_app_tag_name: 'page-a'};
        const pageB = {qsi_app_tag_name: 'page-b'};

        REGISTER_ROUTES('first', [
            makeRoute('first', '/first', pageA),
            makeRoute('second', '/second', pageB),
        ]);

        const rootA: any = document.createElement('div');
        const rootB: any = document.createElement('div');

        const instanceA = new QSI_APP_ROOT_AppRoute(rootA);
        const instanceB = new QSI_APP_ROOT_AppRoute(rootB);

        instanceA.onInit();
        instanceB.onInit();

        // Оба экземпляра отрендерили дефолтную страницу
        expect(rootA.innerHTML).to.contain('page-a');
        expect(rootB.innerHTML).to.contain('page-a');

        // Уничтожаем первый экземпляр
        instanceA.onDestroy();

        // Навигация ко второй странице
        ROUTE().SHOW_PAGE('second');

        // Второй экземпляр жив и отрендерил новую страницу
        expect(rootB.innerHTML).to.contain('page-b');
        // Первый экземпляр мёртв — его содержимое не изменилось
        expect(rootA.innerHTML).to.not.contain('page-b');
    });
});