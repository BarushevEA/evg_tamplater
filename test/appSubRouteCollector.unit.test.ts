import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// libs фиксируют window/document при загрузке модуля (browserVariables.ts),
// а mocha грузит все спеки в один процесс: если поднять jsdom и сделать
// require на уровне файла, этот jsdom «приклеится» к закэшированным модулям
// и сломает другие спеки. Поэтому jsdom и require — внутри before().
describe('appSubRoute collector per-instance', () => {

    let QSI_APP_ROOT_SubRoute: any;
    let REGISTER_SUB_ROUTES: any;
    let SUB_ROUTE: any;

    let previousGlobals: Record<string, any> = {};

    before(() => {
        // Сохраняем globals, чтобы after() вернул их обратно.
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

    it('destroy старого инстанса не убивает регистрацию нового с тем же именем', () => {
        REGISTER_SUB_ROUTES({
            name: 'sr-test',
            defaultPage: 'page1',
            pages: [
                {name: 'page1', page: {qsi_app_tag_name: 'page-one'}},
                {name: 'page2', page: {qsi_app_tag_name: 'page-two'}},
            ],
        });

        const rootA: any = document.createElement('div');
        rootA.setAttribute('name', 'sr-test');
        const rootB: any = document.createElement('div');
        rootB.setAttribute('name', 'sr-test');

        const instanceA = new QSI_APP_ROOT_SubRoute(rootA);
        const instanceB = new QSI_APP_ROOT_SubRoute(rootB);

        instanceA.onInit();
        instanceB.onInit();

        // Оба инстанса отрендерили дефолтную страницу
        expect(rootA.innerHTML).to.contain('page-one');
        expect(rootB.innerHTML).to.contain('page-one');

        // Уничтожаем старый инстанс; повторный destroy должен быть безопасен
        instanceA.onDestroy();
        instanceA.onDestroy();

        // Навигация: новый инстанс жив и рендерит страницу
        SUB_ROUTE('sr-test').SHOW_PAGE('page2');

        expect(rootB.innerHTML).to.contain('page-two');
        // Старый инстанс мёртв — его содержимое не изменилось
        expect(rootA.innerHTML).to.not.contain('page-two');

        instanceB.onDestroy();
    });
});