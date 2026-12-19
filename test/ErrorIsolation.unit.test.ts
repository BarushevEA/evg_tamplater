import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// jsdom должен быть поднят до загрузки libs: browserVariables.ts фиксирует
// window/document при загрузке модуля, а rootUtils.ts при загрузке создаёт
// буфер TXT-VAL элементов (тот же паттерн, что в RootUtilsDelta.unit.test.ts).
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
    changeBindFunctions,
} = require('../libs/elements/rootElements/rootUtils');
const {Observable, Collector} = require('evg_observable');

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

describe('Error isolation per binding', () => {

    let errorCalls: any[][];
    let originalError: typeof console.error;

    beforeEach(() => {
        errorCalls = [];
        originalError = console.error;
        console.error = (...args: any[]) => {
            errorCalls.push(args);
        };
    });

    afterEach(() => {
        console.error = originalError;
    });

    describe('changeBindValues', () => {
        it('updates the second binding and logs the error when the first getter throws', () => {
            const cmt = {
                failBad: false,
                get bad(): string {
                    if (cmt.failBad) throw new Error('boom');
                    return 'fixed';
                },
                good: 'ok',
            };
            const root = createRoot(
                '<qsi-bind>bad</qsi-bind><qsi-bind>good</qsi-bind>', cmt);
            detectInjectedData(root);

            // Геттер бросает только после компиляции (detectInjectedData
            // читает значение для определения isFunction).
            cmt.failBad = true;
            cmt.good = 'updated';
            changeBindValues(root);

            const goodBind = root.ahe_bndVls[1];
            expect(goodBind.textElement.textContent).to.equal('updated');

            expect(errorCalls).to.have.length(1);
            expect(errorCalls[0][0]).to.equal('[Qusi] Binding update failed:');
            expect(errorCalls[0][1]).to.equal('bad');
            expect(errorCalls[0][2]).to.be.instanceOf(Error);
        });
    });

    describe('changeIfConditions', () => {
        it('still processes the second entry when the first condition function throws', () => {
            const cmt = {
                failCheck: false,
                check(): boolean {
                    if (cmt.failCheck) throw new Error('boom');
                    return true;
                },
                isVisible: true,
            };
            const root = createRoot(
                '<div qsi-if="check">a</div><div qsi-if="isVisible">b</div>', cmt);
            detectInjectedData(root);

            cmt.failCheck = true;
            changeIfConditions(root);

            // Первый entry упал, второй обработан: isVisible=true → добавлен.
            const secondIf = root.ahe_IfLst[1];
            expect(secondIf.valueName).to.equal('isVisible');
            expect(secondIf.ifParent.contains(secondIf.ifElement)).to.equal(true);

            expect(errorCalls).to.have.length(1);
            expect(errorCalls[0][0]).to.equal('[Qusi] Binding update failed:');
            expect(errorCalls[0][1]).to.equal('check');

            // Второй entry корректно удаляется при isVisible=false.
            // Функцию чиним, чтобы отделить удаление второго entry от повторов ошибки.
            cmt.failCheck = false;
            cmt.isVisible = false;
            changeIfConditions(root);
            expect(secondIf.ifParent.contains(secondIf.ifElement)).to.equal(false);
            expect(errorCalls).to.have.length(1);
        });
    });

    describe('changeForOf', () => {
        it('still renders the second list when the first array getter throws', () => {
            const cmt = {
                failBad: false,
                get badList(): any[] {
                    if (cmt.failBad) throw new Error('boom');
                    return [{id: 1}];
                },
                goodList: [{id: 1}, {id: 2}],
            };
            const root = createRoot(
                '<my-item qsi-for="badList"></my-item>' +
                '<my-item qsi-for="goodList"></my-item>', cmt);
            detectInjectedData(root);

            cmt.failBad = true;
            changeForOf(root);

            const secondForOf = root.ahe_ForOfLst[1];
            expect(secondForOf.valueName).to.equal('goodList');
            expect(secondForOf.children).to.have.length(2);
            expect(secondForOf.parent.children).to.have.length(2);

            expect(errorCalls).to.have.length(1);
            expect(errorCalls[0][0]).to.equal('[Qusi] Binding update failed:');
            expect(errorCalls[0][1]).to.equal('badList');
        });
    });

    describe('changeBindFunctions', () => {
        it('updates the second function binding when the first throws', () => {
            const cmt = {
                failFn: false,
                fnBad(): string {
                    if (cmt.failFn) throw new Error('boom');
                    return 'fixed';
                },
                fnGood(): string {
                    return 'val';
                },
            };
            const root = createRoot(
                '<qsi-bind>fnBad</qsi-bind><qsi-bind>fnGood</qsi-bind>', cmt);
            detectInjectedData(root);

            cmt.failFn = true;
            changeBindFunctions(root);

            const goodBind = root.ahe_bndFns[1];
            expect(goodBind.textElement.textContent).to.equal('val');

            expect(errorCalls).to.have.length(1);
            expect(errorCalls[0][0]).to.equal('[Qusi] Binding update failed:');
            expect(errorCalls[0][1]).to.equal('fnBad');
        });
    });

    describe('changeClsConditions', () => {
        it('still toggles the second class condition when the first throws', () => {
            const cmt = {
                failCheck: false,
                check(): boolean {
                    if (cmt.failCheck) throw new Error('boom');
                    return true;
                },
                other: true,
            };
            const root = createRoot(
                '<div qsi-cls="check?yes:no other?on:off"></div>', cmt);
            detectInjectedData(root);

            cmt.failCheck = true;
            changeClsConditions(root);

            const element = root.ahe_ClsIfLst[0].element;
            // Первый класс не переключён (исключение), второй — да.
            expect(element.classList.contains('yes')).to.equal(false);
            expect(element.classList.contains('no')).to.equal(false);
            expect(element.classList.contains('on')).to.equal(true);
            expect(element.classList.contains('off')).to.equal(false);

            expect(errorCalls).to.have.length(1);
            expect(errorCalls[0][0]).to.equal('[Qusi] Binding update failed:');
            expect(errorCalls[0][1]).to.equal('check');
        });
    });

    describe('retry semantics', () => {
        it('updates a binding after its getter stops throwing (lastData not corrupted)', () => {
            const cmt = {
                failBad: false,
                get bad(): string {
                    if (cmt.failBad) throw new Error('boom');
                    return 'fixed';
                },
                good: 'ok',
            };
            const root = createRoot(
                '<qsi-bind>bad</qsi-bind><qsi-bind>good</qsi-bind>', cmt);
            detectInjectedData(root);

            // Первый проход: bad бросает, lastData остаётся APP_RANDOM_STR.
            cmt.failBad = true;
            changeBindValues(root);
            const badBind = root.ahe_bndVls[0];
            expect(errorCalls).to.have.length(1);

            // Второй проход после починки геттера: значение применяется.
            cmt.failBad = false;
            changeBindValues(root);

            expect(badBind.textElement.textContent).to.equal('fixed');
            expect(badBind.lastData).to.equal('fixed');
            expect(errorCalls).to.have.length(1);
        });
    });
});