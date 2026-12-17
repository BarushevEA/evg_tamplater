import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Контракт (эпик render-core-hardening, таск for-on-plain-elements; FINDINGS §4):
// qsi-for работает ТОЛЬКО на кастомных (app) элементах. В detectForCycle
// (libs/elements/rootElements/rootUtils.ts) проверка isAppElement стоит ДО
// чтения атрибута `for`, поэтому на обычном <div qsi-for="..."> цикл молча
// игнорируется: потомки не рендерятся, ошибок и варнингов в консоли нет.
// Эти тесты фиксируют поведение как явный контракт — если порядок проверок
// в detectForCycle изменится, спека это поймает.
//
// Инфраструктура как в RootUtilsForLeak.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей (libs фиксируют window/document при
// загрузке), восстановление globals в after().

describe('RootUtils qsi-for on plain elements', () => {

    let previousGlobals: Record<string, any> = {};
    let dom: JSDOM;
    let detectInjectedData: any;
    let Observable: any;
    let Collector: any;

    before(() => {
        const keys = ['window', 'document', 'HTMLElement', 'customElements', 'Node', 'Element'];
        for (const key of keys) {
            previousGlobals[key] = (globalThis as any)[key];
        }

        dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');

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

        detectInjectedData = require('../libs/elements/rootElements/rootUtils').detectInjectedData;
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
    // (см. createRoot в RootUtilsCompile/RootUtilsForLeak).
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

    it('обычный <div qsi-for>: цикл молча игнорируется — без потомков, без ошибок, без варнингов', () => {
        const warnings: string[] = [];
        const originalWarn = console.warn;
        console.warn = (...args: any[]) => warnings.push(args.join(' '));

        let root: any;
        try {
            root = createRoot({items: [{id: 1}, {id: 2}]});
            root.innerHTML = '<div qsi-for="items">content</div>';
            detectInjectedData(root);
        } finally {
            console.warn = originalWarn;
        }

        // Цикл не запускался: ни одного потомка, запись в ahe_ForOfLst не создана.
        expect(root.ahe_ForOfLst).to.be.empty;

        // div остался в DOM как есть: атрибут qsi-for НЕ удалён, детей нет.
        const div = root.firstElementChild;
        expect(div.tagName).to.equal('DIV');
        expect(div.getAttribute('qsi-for')).to.equal('items');
        expect(div.children).to.have.length(0);

        // Компилятор пометил элемент как обработанный (qsi-i), но qsi-for не тронул.
        expect(div.getAttribute('qsi-i')).to.equal('[]');

        // qsi-for — известный атрибут, dev-диагностика не срабатывает:
        // отказ полностью «тихий».
        expect(warnings).to.be.empty;
    });

    it('контраст: тот же qsi-for на кастомном элементе работает — цикл выполняется', () => {
        // Кастом-элемент с контрактом app-элемента (ahe_isCustomAppElement +
        // ahe_onPChlRdy$ + sendMessage), как MyItem в RootUtilsCompile.
        class ForItem extends dom.window.HTMLElement {
            ahe_isCustomAppElement = true;
            ahe_onPChlRdy$ = new Observable(undefined);
            received: any[] = [];

            sendMessage(data: any): void {
                this.received.push(data);
            }
        }

        dom.window.customElements.define('for-plain-item', ForItem);

        const root = createRoot({items: [{id: 1}, {id: 2}]});
        root.innerHTML = '<for-plain-item qsi-for="items"></for-plain-item>';
        detectInjectedData(root);

        expect(root.ahe_ForOfLst).to.have.length(1);
        const forOf = root.ahe_ForOfLst[0];
        expect(forOf.valueName).to.equal('items');
        expect(forOf.children).to.have.length(2);

        // Каждый потомок получил свой элемент массива через канал.
        expect((forOf.children[0] as any).received).to.deep.equal([{id: 1}]);
        expect((forOf.children[1] as any).received).to.deep.equal([{id: 2}]);

        // Шаблонный элемент удалён из DOM, атрибут qsi-for с него снят.
        expect(root.contains(forOf.template)).to.equal(false);
        expect(forOf.template.getAttribute('qsi-for')).to.equal(null);
    });
});