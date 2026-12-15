import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// jsdom должен быть поднят до загрузки libs: browserVariables.ts фиксирует
// window/document при загрузке модуля, а rootUtils.ts при загрузке создаёт
// буфер TXT-VAL элементов.
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');

(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).customElements = dom.window.customElements;
(globalThis as any).Node = dom.window.Node;
(globalThis as any).Element = dom.window.Element;

const {detectInjectedData} = require('../libs/elements/rootElements/rootUtils');
const {Observable, Collector} = require('../libs/Observables');
const {APP_RANDOM_STR} = require('../libs/env/env');

// Кастом-элемент для кейсов qsi-for / qsi-channel: в реальном приложении
// шаблон — зарегистрированный компонент с ahe_isCustomAppElement, каналом
// и ahe_onPChlRdy$.
class MyItem extends dom.window.HTMLElement {
    ahe_isCustomAppElement = true;
    ahe_onPChlRdy$ = new Observable(undefined);
    received: any[] = [];

    sendMessage(data: any): void {
        this.received.push(data);
    }
}

dom.window.customElements.define('my-item', MyItem);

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
    root.beforeDestroy$ = () => new Observable(false);
    return root;
};

const infoOf = (element: Element): string | null => element.getAttribute('qsi-i');

describe('RootUtils compile', () => {

    describe('qsi-bind', () => {
        it('detects a single qsi-bind and builds ahe_bndVls', () => {
            const root = createRoot('<qsi-bind>counter</qsi-bind>', {counter: 5});
            detectInjectedData(root);

            expect(root.ahe_bndVls).to.have.length(1);
            const bind = root.ahe_bndVls[0];
            expect(bind.valueName).to.equal('counter');
            expect(bind.lastData).to.equal(APP_RANDOM_STR);
            expect(bind.textElement.tagName).to.equal('QSI-BIND');
            expect(bind.textElement.innerHTML).to.equal('counter');
            expect(infoOf(bind.textElement)).to.equal('[bind]');
            expect(root.ahe_bndFns).to.be.empty;
        });

        it('routes qsi-bind with a function value to ahe_bndFns', () => {
            const root = createRoot('<qsi-bind>getLabel</qsi-bind>', {getLabel: () => 'label'});
            detectInjectedData(root);

            expect(root.ahe_bndVls).to.be.empty;
            expect(root.ahe_bndFns).to.have.length(1);
            expect(root.ahe_bndFns[0].valueName).to.equal('getLabel');
            expect(root.ahe_bndFns[0].lastData).to.equal(APP_RANDOM_STR);
        });
    });

    describe('qsi-if', () => {
        it('builds ahe_IfLst and replaces the element with an if-parent', () => {
            const root = createRoot('<div qsi-if="isVisible">content</div>', {isVisible: true});
            detectInjectedData(root);

            expect(root.ahe_IfLst).to.have.length(1);
            const onIf = root.ahe_IfLst[0];
            expect(onIf.valueName).to.equal('isVisible');
            expect(onIf.isInversion).to.equal(false);
            expect(onIf.isFunction).to.equal(false);
            expect(onIf.oldCondition).to.equal(false);
            expect(onIf.ifParent.tagName).to.equal('TXT-VAL');
            expect(infoOf(onIf.ifParent)).to.equal('[ifp]');
            // Элемент удалён из DOM, ifParent занял его место
            expect(root.contains(onIf.ifElement)).to.equal(false);
            expect(root.contains(onIf.ifParent)).to.equal(true);
            expect(onIf.ifElement.getAttribute('qsi-if')).to.equal(null);
            expect(infoOf(onIf.ifElement)).to.equal('[ifc]');
        });

        it('parses inversion in qsi-if', () => {
            const root = createRoot('<div qsi-if="!isHidden"></div>', {isHidden: false});
            detectInjectedData(root);

            expect(root.ahe_IfLst).to.have.length(1);
            expect(root.ahe_IfLst[0].valueName).to.equal('isHidden');
            expect(root.ahe_IfLst[0].isInversion).to.equal(true);
        });
    });

    describe('qsi-for', () => {
        it('builds ahe_ForOfLst, creates children and sends data through the channel', () => {
            const root = createRoot('<my-item qsi-for="items"></my-item>', {
                items: [{id: 1}, {id: 2}],
            });
            detectInjectedData(root);

            expect(root.ahe_ForOfLst).to.have.length(1);
            const forOf = root.ahe_ForOfLst[0];
            expect(forOf.valueName).to.equal('items');
            expect(forOf.children).to.have.length(2);
            expect(forOf.parent.tagName).to.equal('TXT-VAL');
            expect(infoOf(forOf.parent)).to.equal('[for-of]');
            expect(root.contains(forOf.parent)).to.equal(true);
            // Шаблон удалён из DOM, атрибут снят
            expect(root.contains(forOf.template)).to.equal(false);
            expect(forOf.template.getAttribute('qsi-for')).to.equal(null);
            // Каждый потомок — app-элемент, получивший свой элемент массива
            expect(forOf.children[0].received).to.deep.equal([{id: 1}]);
            expect(forOf.children[1].received).to.deep.equal([{id: 2}]);
            expect(forOf.children[0].ahe_pnt_chl).to.equal(root);
        });

        it('handles an empty array: ForOfLst is created with no children', () => {
            const root = createRoot('<my-item qsi-for="items"></my-item>', {items: []});
            detectInjectedData(root);

            expect(root.ahe_ForOfLst).to.have.length(1);
            expect(root.ahe_ForOfLst[0].children).to.have.length(0);
            expect(root.ahe_ForOfLst[0].parent.children).to.have.length(0);
        });
    });

    describe('qsi-cls', () => {
        it('parses ternary and static class conditions', () => {
            const root = createRoot('<div qsi-cls="cond?yes:no static"></div>', {cond: true});
            detectInjectedData(root);

            expect(root.ahe_ClsIfLst).to.have.length(1);
            const clsIf = root.ahe_ClsIfLst[0];
            expect(clsIf.element.tagName).to.equal('DIV');
            expect(clsIf.classConditions).to.have.length(2);

            const ternary = clsIf.classConditions[0];
            expect(ternary.conditionName).to.equal('cond');
            expect(ternary.firstClassName).to.equal('yes');
            expect(ternary.secondClassName).to.equal('no');
            expect(ternary.isConditionDisabled).to.equal(false);
            expect(ternary.isInversion).to.equal(false);
            expect(ternary.isFunction).to.equal(false);

            const staticCls = clsIf.classConditions[1];
            expect(staticCls.firstClassName).to.equal('static');
            expect(staticCls.isConditionDisabled).to.equal(true);
            expect(staticCls.conditionName).to.equal('');

            expect(infoOf(clsIf.element)).to.equal('[cls]');
        });
    });

    describe('qsi-src', () => {
        it('detects qsi-src with a value', () => {
            const root = createRoot('<img qsi-src="imgUrl">', {imgUrl: 'data:image/svg+xml;base64,AAA'});
            detectInjectedData(root);

            expect(root.ahe_srcCms).to.have.length(1);
            expect(root.ahe_srcCms[0].valueName).to.equal('imgUrl');
            expect(root.ahe_srcCms[0].lastData).to.equal('');
            expect(root.ahe_srcCmsFns).to.be.empty;
            expect(infoOf(root.ahe_srcCms[0].textElement)).to.equal('[src]');
        });

        it('routes qsi-src with a function to ahe_srcCmsFns', () => {
            const root = createRoot('<img qsi-src="getImg">', {getImg: () => 'url'});
            detectInjectedData(root);

            expect(root.ahe_srcCms).to.be.empty;
            expect(root.ahe_srcCmsFns).to.have.length(1);
            expect(root.ahe_srcCmsFns[0].valueName).to.equal('getImg');
        });
    });

    describe('qsi-inject_to', () => {
        it('registers the element in ahe_cmt under the injection name', () => {
            const root = createRoot('<div qsi-inject_to="myRef"></div>');
            detectInjectedData(root);

            const div = root.querySelector('div');
            expect(root.ahe_cmt.myRef).to.equal(div);
            expect(div.getAttribute('qsi-inject_to')).to.equal(null);
            expect(infoOf(div)).to.equal('[inj]');
        });
    });

    describe('qsi-channel', () => {
        it('registers an app element as a channel in ahe_cmt', () => {
            const root = createRoot('<my-item qsi-channel="ch"></my-item>');
            detectInjectedData(root);

            const item = root.querySelector('my-item');
            expect(root.ahe_cmt.ch).to.equal(item);
            expect(item.getAttribute('qsi-channel')).to.equal(null);
            expect(infoOf(item)).to.equal('[cnl]');
            expect(item.ahe_pnt_chl).to.equal(root);
        });
    });

    describe('multiple attributes on one element', () => {
        it('compiles click, if and cls together', () => {
            const calls: any[] = [];
            const onClick: any = (evt: any) => calls.push(evt);
            const root = createRoot(
                '<button qsi-click="onClick" qsi-if="isVisible" qsi-cls="active:isActive">Click</button>',
                {onClick, isVisible: true, isActive: false},
            );
            detectInjectedData(root);

            expect(root.ahe_IfLst).to.have.length(1);
            expect(root.ahe_ClsIfLst).to.have.length(1);
            const button = root.ahe_IfLst[0].ifElement;
            expect((<any>button).onclick).to.be.a('function');
            expect(button.getAttribute('qsi-click')).to.equal(null);
            expect(button.getAttribute('qsi-if')).to.equal(null);
            expect(button.getAttribute('qsi-cls')).to.equal(null);
            expect(infoOf(button)).to.equal('[clk ifc cls]');
            // Метод привязан к элементу
            expect(onClick.htmlElements[1]).to.deep.equal([button]);
            // Клик вызывает метод компонента
            const evt = new dom.window.Event('click');
            (<any>button).onclick(evt);
            expect(calls).to.deep.equal([evt]);
        });
    });

    describe('nested elements', () => {
        it('processes every free child in document order', () => {
            const root = createRoot(
                '<div><qsi-bind>a</qsi-bind><p qsi-if="b"></p></div>',
                {a: 'x', b: true},
            );
            detectInjectedData(root);

            expect(root.ahe_bndVls).to.have.length(1);
            expect(root.ahe_bndVls[0].valueName).to.equal('a');
            expect(root.ahe_IfLst).to.have.length(1);
            expect(root.ahe_IfLst[0].valueName).to.equal('b');
            // Обёртке див нечего инъецировать — получает пустой INFO
            expect(infoOf(root.querySelector('div'))).to.equal('[]');
        });
    });

    describe('element without qsi attributes', () => {
        it('leaves all observation lists empty', () => {
            const root = createRoot('<div>plain</div>');
            detectInjectedData(root);

            expect(root.ahe_nVls).to.be.empty;
            expect(root.ahe_bndVls).to.be.empty;
            expect(root.ahe_nFns).to.be.empty;
            expect(root.ahe_bndFns).to.be.empty;
            expect(root.ahe_srcCms).to.be.empty;
            expect(root.ahe_srcCmsFns).to.be.empty;
            expect(root.ahe_IfLst).to.be.empty;
            expect(root.ahe_ClsIfLst).to.be.empty;
            expect(root.ahe_ForOfLst).to.be.empty;
            expect(infoOf(root.querySelector('div'))).to.equal('[]');
        });
    });
});
