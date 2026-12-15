import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// jsdom должен быть поднят до загрузки libs: browserVariables.ts фиксирует
// window/document при загрузке модуля, а rootUtils.ts при загрузке создаёт
// буфер TXT-VAL элементов (тот же паттерн, что в RootUtilsCompile.unit.test.ts).
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');

(globalThis as any).window = dom.window;
(globalThis as any).document = dom.window.document;
(globalThis as any).HTMLElement = dom.window.HTMLElement;
(globalThis as any).customElements = dom.window.customElements;
(globalThis as any).Node = dom.window.Node;
(globalThis as any).Element = dom.window.Element;

const {
    detectInjectedData,
    changeForOf,
    changeIfConditions,
    changeClsConditions,
    changeBindValues,
    changeSource,
} = require('../libs/elements/rootElements/rootUtils');
const {Observable, Collector} = require('../libs/Observables');

// Кастом-элемент для кейсов qsi-for: в реальном приложении шаблон цикла —
// зарегистрированный компонент с ahe_isCustomAppElement и каналом.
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

const lastReceived = (item: any): any => item.received[item.received.length - 1];

describe('RootUtils delta', () => {

    describe('changeForOf', () => {
        it('adds new children when the array grows', () => {
            const cmt = {items: [{id: 1}, {id: 2}]};
            const root = createRoot('<my-item qsi-for="items"></my-item>', cmt);
            detectInjectedData(root);

            const forOf = root.ahe_ForOfLst[0];
            cmt.items = [{id: 1}, {id: 2}, {id: 3}];
            changeForOf(root);

            expect(forOf.children).to.have.length(3);
            expect(forOf.parent.children).to.have.length(3);
            expect(lastReceived(forOf.children[2])).to.deep.equal({id: 3});
        });

        it('removes children when the array shrinks', () => {
            const cmt = {items: [{id: 1}, {id: 2}]};
            const root = createRoot('<my-item qsi-for="items"></my-item>', cmt);
            detectInjectedData(root);

            const forOf = root.ahe_ForOfLst[0];
            cmt.items = [{id: 1}];
            changeForOf(root);

            expect(forOf.children).to.have.length(1);
            expect(forOf.parent.children).to.have.length(1);
            // Оставшемуся потомку данные пересылаются заново
            expect(lastReceived(forOf.children[0])).to.deep.equal({id: 1});
        });

        it('keeps order: every child receives the data of its position', () => {
            const cmt = {items: [{id: 1}, {id: 2}, {id: 3}]};
            const root = createRoot('<my-item qsi-for="items"></my-item>', cmt);
            detectInjectedData(root);

            const forOf = root.ahe_ForOfLst[0];
            cmt.items = [{id: 3}, {id: 1}, {id: 2}];
            changeForOf(root);

            expect(forOf.children).to.have.length(3);
            expect(lastReceived(forOf.children[0])).to.deep.equal({id: 3});
            expect(lastReceived(forOf.children[1])).to.deep.equal({id: 1});
            expect(lastReceived(forOf.children[2])).to.deep.equal({id: 2});
        });

        it('removes all children for an empty array', () => {
            const cmt = {items: [{id: 1}, {id: 2}]};
            const root = createRoot('<my-item qsi-for="items"></my-item>', cmt);
            detectInjectedData(root);

            const forOf = root.ahe_ForOfLst[0];
            cmt.items = [];
            changeForOf(root);

            expect(forOf.children).to.have.length(0);
            expect(forOf.parent.children).to.have.length(0);
        });
    });
    describe('changeIfConditions', () => {
        it('shows the element when the condition becomes true', () => {
            const cmt = {isVisible: true};
            const root = createRoot('<div qsi-if="isVisible">content</div>', cmt);
            detectInjectedData(root);

            const onIf = root.ahe_IfLst[0];
            changeIfConditions(root);

            expect(onIf.oldCondition).to.equal(true);
            expect(onIf.ifParent.contains(onIf.ifElement)).to.equal(true);
            expect(root.contains(onIf.ifParent)).to.equal(true);
        });

        it('hides the element when the condition becomes false', () => {
            const cmt = {isVisible: true};
            const root = createRoot('<div qsi-if="isVisible">content</div>', cmt);
            detectInjectedData(root);

            const onIf = root.ahe_IfLst[0];
            changeIfConditions(root);
            cmt.isVisible = false;
            changeIfConditions(root);

            expect(onIf.oldCondition).to.equal(false);
            expect(onIf.ifParent.contains(onIf.ifElement)).to.equal(false);
        });

        it('respects inversion: !isHidden shows the element when isHidden is false', () => {
            const cmt = {isHidden: true};
            const root = createRoot('<div qsi-if="!isHidden">content</div>', cmt);
            detectInjectedData(root);

            const onIf = root.ahe_IfLst[0];
            // isHidden=true → условие !true=false совпадает с oldCondition → DOM не меняется
            changeIfConditions(root);
            expect(onIf.ifParent.contains(onIf.ifElement)).to.equal(false);

            cmt.isHidden = false;
            changeIfConditions(root);
            expect(onIf.oldCondition).to.equal(true);
            expect(onIf.ifParent.contains(onIf.ifElement)).to.equal(true);
        });
    });

    describe('changeBindValues', () => {
        it('updates textContent when the value changes', () => {
            const cmt = {counter: 5};
            const root = createRoot('<qsi-bind>counter</qsi-bind>', cmt);
            detectInjectedData(root);

            changeBindValues(root);

            const bind = root.ahe_bndVls[0];
            expect(bind.textElement.textContent).to.equal('5');
            expect(bind.lastData).to.equal(5);
        });

        it('skips elements whose data has not changed', () => {
            const cmt = {counter: 5};
            const root = createRoot('<qsi-bind>counter</qsi-bind>', cmt);
            detectInjectedData(root);

            changeBindValues(root);
            const bind = root.ahe_bndVls[0];
            // Ручная мутация DOM: повторный вызов с тем же значением её не перетрёт
            bind.textElement.textContent = 'manual';
            changeBindValues(root);

            expect(bind.textElement.textContent).to.equal('manual');
        });
    });

    describe('changeClsConditions', () => {
        it('toggles ternary classes on condition change', () => {
            const cmt = {cond: true};
            const root = createRoot('<div qsi-cls="cond?yes:no"></div>', cmt);
            detectInjectedData(root);

            const clsIf = root.ahe_ClsIfLst[0];
            const element = clsIf.element;
            changeClsConditions(root);

            expect(element.classList.contains('yes')).to.equal(true);
            expect(element.classList.contains('no')).to.equal(false);

            cmt.cond = false;
            changeClsConditions(root);

            expect(element.classList.contains('yes')).to.equal(false);
            expect(element.classList.contains('no')).to.equal(true);
        });

        it('adds a static class', () => {
            const root = createRoot('<div qsi-cls="static"></div>');
            detectInjectedData(root);

            const element = root.ahe_ClsIfLst[0].element;
            changeClsConditions(root);

            expect(element.classList.contains('static')).to.equal(true);
        });
    });

    describe('changeSource', () => {
        it('sets src from the handler value', () => {
            const cmt = {imgUrl: 'a.svg'};
            const root = createRoot('<img qsi-src="imgUrl">', cmt);
            detectInjectedData(root);

            changeSource(root);

            const srcCm = root.ahe_srcCms[0];
            expect(srcCm.textElement.getAttribute('src')).to.equal('a.svg');
            expect(srcCm.lastData).to.equal('a.svg');
        });

        it('falls back to an empty string for undefined', () => {
            const cmt = {imgUrl: 'a.svg'};
            const root = createRoot('<img qsi-src="imgUrl">', cmt);
            detectInjectedData(root);

            changeSource(root);
            cmt.imgUrl = undefined;
            changeSource(root);

            const srcCm = root.ahe_srcCms[0];
            expect(srcCm.textElement.getAttribute('src')).to.equal('');
            expect(srcCm.lastData).to.equal('');
        });
    });
});