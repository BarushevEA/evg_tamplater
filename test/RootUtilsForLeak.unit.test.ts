import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Гипотеза (FINDINGS §4 / epic render-core-hardening): при сокращении qsi-for
// подписки удаляемых потомков «текут», т.к. updateForOfChildren убирает DOM-узлы,
// а отписка держится только на disconnectedCallback.
//
// Вывод проверки: утечки НЕТ. Каждый потомок qsi-for — настоящий RootHtmlElement,
// который в конструкторе (onCreate) подписывается и складывает подписку в свой
// ahe_clr. При сокращении массива updateForOfChildren вызывает removeElement(child),
// а удаление подключённого к документу кастом-элемента синхронно вызывает
// disconnectedCallback -> destroyElement() -> ahe_clr.unsubscribeAll().
//
// ВАЖНО (нюанс инфраструктуры): lifecycle-колбэки срабатывают только в
// ПОДКЛЮЧЁННОМ дереве. Существующие спеки RootUtilsCompile/RootUtilsDelta строят
// корень через document.createElement и НЕ подключают его к document.body, поэтому
// наивный тест на таком корне показал бы ложную утечку. Здесь корень подключается
// к body — см. также companion-кейс про отсоединённое дерево ниже.
//
// Инфраструктура как в appRouteDestroy.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей (libs фиксируют window/document при
// загрузке), восстановление globals в after().
describe('RootUtils qsi-for subscription lifecycle', () => {

    let previousGlobals: Record<string, any> = {};
    let detectInjectedData: any;
    let changeForOf: any;
    let getOption: any;
    let Observable: any;
    let Collector: any;

    before(() => {
        const keys = ['window', 'document', 'HTMLElement', 'customElements', 'Node', 'Element'];
        for (const key of keys) {
            previousGlobals[key] = (globalThis as any)[key];
        }

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');

        (globalThis as any).window = dom.window;
        (globalThis as any).document = dom.window.document;
        (globalThis as any).HTMLElement = dom.window.HTMLElement;
        (globalThis as any).customElements = dom.window.customElements;
        (globalThis as any).Node = dom.window.Node;
        (globalThis as any).Element = dom.window.Element;

        // Сбрасываем кэш цепочки, чтобы модули зафиксировали НАШ jsdom-объект
        // window (browserVariables.ts читает window/document при загрузке).
        const chain = [
            '../libs/elements/rootElements/rootUtils',
            '../libs/elements/rootElements/RootHtmlElement',
            '../libs/elements/registrator/registrator',
            '../libs/env/browserVariables',
            '../libs/env/env',
        ];
        for (const p of chain) {
            delete require.cache[require.resolve(p)];
        }

        const rootUtils = require('../libs/elements/rootElements/rootUtils');
        detectInjectedData = rootUtils.detectInjectedData;
        changeForOf = rootUtils.changeForOf;
        getOption = require('../libs/elements/registrator/registrator').getOption;
        const observable = require('evg_observable');
        Observable = observable.Observable;
        Collector = observable.Collector;
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    // Корень с тем же интерфейсом ahe_*, что и у настоящего RootHtmlElement
    // (см. createRoot в RootUtilsCompile/RootUtilsDelta).
    const createRoot = (cmt: any): any => {
        const root: any = document.createElement('div');
        root.ahe_nmr = 1;
        root.ahe_nVls = [];
        root.ahe_bndVls = [];
        root.ahe_nFns = [];
        root.ahe_srcCms = [];
        root.ahe_srcCmsFns = [];
        root.ahe_bndFns = [];
        root.ahe_IfLst = [];
        root.ahe_ClsIfLst = [];
        root.ahe_ForOfLst = [];
        root.ahe_cmt = cmt;
        root.ahe_clr = new Collector();
        root.ahe_pnt_chl = undefined;
        root.isAppElement = (element: any) => !!element?.ahe_isCustomAppElement;
        root.beforeDestroy$ = () => new Observable(false);
        return root;
    };

    it('подключённый корень: при сокращении массива удалённые потомки отписываются (утечки нет)', () => {
        const shared$ = new Observable(0);

        // Настоящий компонент: в onCreate подписывается на общий observable и
        // складывает подписку в коллекцию элемента (как это делают сервисы в app).
        class LeakItem {
            constructor(readonly el: any) {
            }

            onCreate(): void {
                this.el.collect(shared$.subscribe(() => {
                }));
            }
        }

        const option = getOption(LeakItem, 'leak-item-connected', '<div>item</div>');
        customElements.define('leak-item-connected', option.target);

        const root = createRoot({items: [{id: 1}, {id: 2}, {id: 3}]});
        root.innerHTML = '<leak-item-connected qsi-for="items"></leak-item-connected>';
        // КОРЕНЬ ПОДКЛЮЧАЕТСЯ К BODY — иначе disconnectedCallback не сработает
        // и потомки не отпишутся (ложная «утечка»).
        document.body.appendChild(root);

        detectInjectedData(root);

        // Три потомка подписались; шаблонный элемент удалён компилятором и
        // тоже отписался через disconnectedCallback.
        expect(shared$.size()).to.equal(3);

        root.ahe_cmt.items = [{id: 1}];
        changeForOf(root);

        // Утечки нет: два удалённых потомка отписались через disconnectedCallback.
        expect(shared$.size()).to.equal(1);
        expect(root.ahe_ForOfLst[0].children).to.have.length(1);

        root.remove();
    });

    it('отсоединённый корень: lifecycle-колбэки НЕ срабатывают (нюанс инфраструктуры)', () => {
        // Companion-кейс: в отсоединённом дереве connectedCallback/disconnectedCallback
        // не вызываются, поэтому destroyElement() (и отписка ahe_clr) не происходит.
        // Это не реальная утечка — отсоединённые узлы собираются GC, — но именно
        // поэтому тест утечки выше обязан использовать корень, подключённый к body.
        // Кейс фиксирует нюанс, чтобы тест нельзя было «упростить» до отсоединённого
        // корня и не получить ложный результат.
        let destroyCount = 0;

        class DetachedItem {
            constructor(readonly el: any) {
            }

            onDestroy(): void {
                destroyCount++;
            }
        }

        const option = getOption(DetachedItem, 'leak-item-detached', '<div>item</div>');
        customElements.define('leak-item-detached', option.target);

        const root = createRoot({items: [{id: 1}, {id: 2}]});
        root.innerHTML = '<leak-item-detached qsi-for="items"></leak-item-detached>';
        // root НЕ подключён к document.body

        detectInjectedData(root);

        root.ahe_cmt.items = [{id: 1}];
        changeForOf(root);

        // Узлы удалены из DOM, но destroy не вызывался: в отсоединённом дереве
        // disconnectedCallback не срабатывает.
        expect(destroyCount).to.equal(0);
        expect(root.ahe_ForOfLst[0].children).to.have.length(1);
    });
});