import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Контракт (эпик render-core-hardening, таск rootutils-minor-fixes; FINDINGS §4):
// getFreeChildren (libs/elements/rootElements/rootUtils.ts) использует
// querySelectorAll, который НЕ пробивается через shadow root. Поэтому при
// isShadow: true (RootHtmlElement.connectedCallback → attachShadow) вложенные
// qsi-* атрибуты внутри shadow-шаблона НЕ компилируются: detectInjectedData
// их просто не видит.
//
// Почему это не баг в текущей архитектуре: дистрибутивные custom-элементы
// (custom_elements/*/distribution) кладут в shadow-шаблон только ОДИН
// контейнерный элемент без qsi-* атрибутов; каждый вложенный компонент
// компилирует свой собственный шаблон в своём connectedCallback (light DOM).
// Ограничение станет активным, если кто-то положит qsi-* прямо в
// shadow-шаблон — эти тесты это фиксируют.
//
// Инфраструктура как в rootUtilsFor.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей, восстановление globals в after().

describe('RootUtils shadow root compilation', () => {

    let previousGlobals: Record<string, any> = {};
    let dom: JSDOM;
    let detectInjectedData: any;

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
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    // Корень с тем же интерфейсом ahe_*, что и у настоящего RootHtmlElement
    // (см. createRoot в rootUtilsFor.unit.test.ts).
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
        root.ahe_clr = {unsubscribeAll: () => {}};
        root.ahe_pnt_chl = undefined;
        root.isAppElement = (element: any) => !!element?.ahe_isCustomAppElement;
        return root;
    };

    it('qsi-* внутри shadow root НЕ компилируется — querySelectorAll не пробивается через shadow', () => {
        const root = createRoot({cond: true});
        const shadow = root.attachShadow({mode: 'open'});
        shadow.innerHTML = '<div qsi-if="cond">inside shadow</div>';

        detectInjectedData(root);

        const div = shadow.firstElementChild;
        expect(div).to.not.equal(null);
        // Компилятор элемент не видел: ни пометки qsi-i, ни условий в списках.
        expect(div.getAttribute('qsi-i')).to.equal(null);
        expect(root.ahe_IfLst).to.be.empty;
    });

    it('контраст: тот же qsi-* в light DOM компилируется — пометка qsi-i ставится', () => {
        const root = createRoot({cond: true});
        root.innerHTML = '<div qsi-if="cond">in light dom</div>';

        detectInjectedData(root);

        const div = root.firstElementChild;
        expect(div.getAttribute('qsi-i')).to.not.equal(null);
        expect(root.ahe_IfLst).to.have.length(1);
    });

    it('при наличии shadow root light-DOM потомки хоста всё равно компилируются', () => {
        const root = createRoot({cond: true});
        const shadow = root.attachShadow({mode: 'open'});
        shadow.innerHTML = '<div qsi-if="cond">inside shadow</div>';
        root.innerHTML = '<div qsi-if="cond">in light dom</div>';

        detectInjectedData(root);

        // Light-DOM ребёнок скомпилирован...
        expect(root.firstElementChild.getAttribute('qsi-i')).to.not.equal(null);
        // ...shadow-ребёнок по-прежнему не виден.
        expect(shadow.firstElementChild.getAttribute('qsi-i')).to.equal(null);
    });
});