import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в RootUtilsForLeak.unit.test.ts: libs фиксируют
// window/document при загрузке модуля (browserVariables.ts), а mocha грузит
// все спеки в один процесс. Поэтому jsdom и require — внутри before(),
// сброс кэша цепочки модулей, восстановление globals в after().
describe('RootUtils unknown qsi-* diagnostics', () => {
    let previousGlobals: Record<string, any> = {};
    let detectInjectedData: any;
    let Collector: any;

    let warnings: any[][];
    let originalWarn: any;

    const createRoot = (template: string, cmt: any = {}): any => {
        const root: any = document.createElement('div');
        root.innerHTML = template;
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
        root.beforeDestroy$ = () => new (require('evg_observable').Observable)(false);
        return root;
    };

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

        detectInjectedData = require('../libs/elements/rootElements/rootUtils').detectInjectedData;
        Collector = require('evg_observable').Collector;
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    beforeEach(() => {
        warnings = [];
        originalWarn = console.warn;
        console.warn = (...args: any[]) => warnings.push(args);
    });

    afterEach(() => {
        console.warn = originalWarn;
    });

    it('warns on an unknown qsi-* attribute (typo qsi-source)', () => {
        const root = createRoot('<img qsi-source="imgUrl">', {imgUrl: 'url'});
        detectInjectedData(root);

        expect(warnings).to.have.length(1);
        expect(warnings[0].join(' ')).to.contain('qsi-source');
        expect(warnings[0].join(' ')).to.contain('img');
    });

    it('does not warn on known qsi-* attributes', () => {
        const root = createRoot(
            '<img qsi-src="imgUrl">' +
            '<div qsi-if="isVisible" qsi-cls="active:isActive"></div>' +
            '<button qsi-click="onClick"></button>',
            {imgUrl: 'url', isVisible: true, isActive: false, onClick: () => {}},
        );
        detectInjectedData(root);

        expect(warnings).to.be.empty;
    });

    it('does not warn on non-qsi attributes', () => {
        const root = createRoot('<div class="x" data-id="1" id="main">plain</div>');
        detectInjectedData(root);

        expect(warnings).to.be.empty;
    });

    it('warns for an unknown attribute on a nested element', () => {
        const root = createRoot('<div><span qsi-sourcee="x"></span></div>');
        detectInjectedData(root);

        expect(warnings).to.have.length(1);
        expect(warnings[0].join(' ')).to.contain('qsi-sourcee');
    });

    it('warns once per unknown attribute and still compiles the element', () => {
        const root = createRoot('<div qsi-source="a" qsi-srcc="b"></div>');
        detectInjectedData(root);

        expect(warnings).to.have.length(2);
        // Элемент всё равно компилируется: получает INFO-маркер
        expect(root.querySelector('div').getAttribute('qsi-i')).to.equal('[]');
    });
});