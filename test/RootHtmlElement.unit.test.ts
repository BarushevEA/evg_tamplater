import {expect} from 'chai';
import {JSDOM} from 'jsdom';

// Инфраструктура как в appRouteDestroy.unit.test.ts: jsdom и require — внутри
// before(), сброс кэша цепочки модулей, восстановление globals в after().
// Уникальные tag-имена на каждый тест — customElements.define не повторять.
describe('RootHtmlElement lifecycle', () => {

    let getOption: any;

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

        // Сбрасываем кэш цепочки, чтобы модули зафиксировали НАШ jsdom-объект
        // window (по образцу appRouteDestroy.unit.test.ts).
        const chain = [
            '../libs/elements/rootElements/appRoute',
            '../libs/elements/routing/BrowserPath',
            '../libs/env/browserVariables',
            '../libs/elements/registrator/registrator',
            '../libs/elements/registrator/registerRootElements',
            '../libs/elements/rootElements/RootHtmlElement',
            '../libs/elements/rootElements/appText',
            '../libs/elements/rootElements/qsiBind',
            '../libs/elements/rootElements/appSubRoute',
            '../libs/elements/rootElements/managers/RenderManager',
            '../libs/elements/rootElements/managers/APP_TAG_NAME',
        ];
        for (const p of chain) {
            delete require.cache[require.resolve(p)];
        }

        getOption = require('../libs/elements/registrator/registrator').getOption;
    });

    after(() => {
        for (const key of Object.keys(previousGlobals)) {
            (globalThis as any)[key] = previousGlobals[key];
        }
    });

    it('single mount: connectedCallback выполняет onCreate/onInit, рендерит шаблон и detectChanges', () => {
        let createCalls = 0;
        let initCalls = 0;
        class SingleMountCmt {
            constructor(readonly root: any) {
            }

            onCreate(): void {
                createCalls++;
            }

            onInit(): void {
                initCalls++;
            }
        }

        const option = getOption(SingleMountCmt, 'rhe-single-mount', '<div>hello</div>');
        customElements.define('rhe-single-mount', option.target);

        const el: any = document.createElement('rhe-single-mount');
        let changesDetected = 0;
        let beforeInit = 0;
        el.ahe_onChgDtd$.subscribe(() => changesDetected++);
        el.ahe_bfrIni$.subscribe(() => beforeInit++);

        document.body.appendChild(el);

        expect(createCalls).to.equal(1);
        expect(initCalls).to.equal(1);
        expect(el.innerHTML).to.contain('hello');
        expect(beforeInit).to.equal(1);
        expect(changesDetected).to.equal(1);

        el.remove();
    });

    it('double mount guard: повторное подключение не ломает состояние, qsi-if переживает одно отключение', () => {
        // Часть A: обычный элемент — remove + re-append не падает, состояние консистентно
        let initCallsA = 0;
        class DoubleMountCmt {
            constructor(readonly root: any) {
            }

            onInit(): void {
                initCallsA++;
            }
        }

        const optionA = getOption(DoubleMountCmt, 'rhe-double-mount', '<div>plain</div>');
        customElements.define('rhe-double-mount', optionA.target);

        const elA: any = document.createElement('rhe-double-mount');
        document.body.appendChild(elA);
        expect(initCallsA).to.equal(1);

        elA.remove();
        // Повторное подключение: connectedCallback отрабатывает заново без ошибок
        document.body.appendChild(elA);
        expect(initCallsA).to.equal(2);
        expect(elA.innerHTML).to.contain('plain');

        // Часть B: qsi-if элемент — первое отключение НЕ уничтожает элемент
        let initCallsB = 0;
        class IfGuardCmt {
            constructor(readonly root: any) {
            }

            onInit(): void {
                initCallsB++;
            }
        }

        const optionB = getOption(IfGuardCmt, 'rhe-if-guard', '<div>guarded</div>');
        customElements.define('rhe-if-guard', optionB.target);

        const elB: any = document.createElement('rhe-if-guard');
        elB.setAttribute('qsi-if', 'cond');
        document.body.appendChild(elB);
        // Первый connect с qsi-if и пустым флагом — early return, init не вызван
        expect(initCallsB).to.equal(0);

        elB.remove();
        // Первое отключение ставит ifDoubleInitVar и НЕ уничтожает элемент
        expect(elB.ahe_isDestroyed).to.equal(false);
        expect(elB.ahe_cmt['_______$$bool']).to.equal(true);

        // Повторный connect: флаг уже стоит — полный init выполняется
        document.body.appendChild(elB);
        expect(initCallsB).to.equal(1);
        expect(elB.innerHTML).to.contain('guarded');

        elA.remove();
        elB.remove();
    });

    it('destroy cleanup: remove() уничтожает элемент, повторный destroyElement() — no-op', () => {
        let destroyCalls = 0;
        class DestroyCmt {
            constructor(readonly root: any) {
            }

            onDestroy(): void {
                destroyCalls++;
            }
        }

        const option = getOption(DestroyCmt, 'rhe-destroy', '<div>bye</div>');
        customElements.define('rhe-destroy', option.target);

        const el: any = document.createElement('rhe-destroy');
        document.body.appendChild(el);

        let msgCalls = 0;
        el.ahe_onMsg$.subscribe(() => msgCalls++);

        el.remove();

        expect(el.ahe_isDestroyed).to.equal(true);
        expect(destroyCalls).to.equal(1);

        // Второй вызов destroyElement() — предохранитель, no-op
        el.destroyElement();
        expect(destroyCalls).to.equal(1);

        // Подписки мертвы после unsubscribeAll()
        el.ahe_onMsg$.next('x');
        expect(msgCalls).to.equal(0);
    });

    it('detectChanges delta: мутация observable + detectChanges() обновляет текст в DOM', () => {
        class DeltaCmt {
            counter = 5;

            constructor(readonly root: any) {
            }
        }

        const option = getOption(DeltaCmt, 'rhe-delta', '<qsi-bind>counter</qsi-bind>');
        customElements.define('rhe-delta', option.target);

        const el: any = document.createElement('rhe-delta');
        document.body.appendChild(el);

        // Первичный detectChanges из connectedCallback отрисовал значение
        const bind = el.ahe_bndVls[0];
        expect(bind.textElement.textContent).to.equal('5');

        el.ahe_cmt.counter = 7;
        el.detectChanges();

        expect(bind.textElement.textContent).to.equal('7');

        el.remove();
    });
});