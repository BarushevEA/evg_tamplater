import {expect} from 'chai';

// Ядро шифрования — чистый JS-модуль из шаблона (без side effects при require).
// eslint-disable-next-line @typescript-eslint/no-var-requires
const {getEncryptedObject} = require('../storage/empty_project_example/buildTemplateHandler/encryptClasses');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const encryptList = require('../storage/empty_project_example/buildOptions/cssEncryptList');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const flags = require('../storage/empty_project_example/buildOptions/flags');

describe('EncryptClasses', () => {

    beforeEach(() => {
        encryptList.cssIncludeList.length = 0;
        encryptList.cssExcludeList.length = 0;
        encryptList.jsProcessExcludeList.length = 0;
        flags.flag.isJsCssProcess = false;
    });

    it('maps substring-colliding classes as whole identifiers', () => {
        const js = `var t = "class='btn btn-primary'";`;
        const css = `.btn { color: red; } .btn-primary { color: blue; }`;
        const result = getEncryptedObject(js, css);

        expect(result.css).to.not.contain('.btn ');
        expect(result.css).to.not.contain('.btn-primary');

        const cssClasses = result.css.match(/\.[A-Za-z_][\w-]*/g) || [];
        expect(cssClasses).to.have.length(2);
        expect(cssClasses[0]).to.not.equal(cssClasses[1]);

        const jsValue = /class='([^']*)'/.exec(result.js)![1];
        const jsTokens = jsValue.split(' ');
        expect(jsTokens).to.have.length(2);
        expect(jsTokens[0]).to.not.equal(jsTokens[1]);
        expect(result.css).to.contain('.' + jsTokens[0] + ' ');
        expect(result.css).to.contain('.' + jsTokens[1] + ' ');
    });

    it('recognizes class markers with both quote types', () => {
        const js = `var a = class='foo bar'; var b = class="foo baz";`;
        const css = `.foo {} .bar {} .baz {}`;
        const result = getEncryptedObject(js, css);

        expect(result.js).to.not.contain('foo bar');
        expect(result.js).to.not.contain('foo baz');

        // "foo" маппится в один и тот же псевдоним в обоих значениях
        const first = /class='([^']*)'/.exec(result.js)![1].split(' ');
        const second = /class="([^"]*)"/.exec(result.js)![1].split(' ');
        expect(first[0]).to.equal(second[0]);
    });

    it('is deterministic across two calls', () => {
        const js = `var t = "class='alpha beta'"; var d = "qsi-cls='gamma'";`;
        const css = `.alpha {} .beta {} .gamma {}`;
        const first = getEncryptedObject(js, css);
        const second = getEncryptedObject(js, css);
        expect(second).to.deep.equal(first);
    });

    it('parses qsi-cls conditional and alias syntax', () => {
        // Документированный синтаксис (README): "condition?class1:class2" и "class1:condition"
        const js = `var t = "qsi-cls='on?active:visible off plain styled:cond'";`;
        const css = `.active {} .visible {} .off {} .plain {} .styled {} .cond {}`;
        const result = getEncryptedObject(js, css);

        const value = /qsi-cls='([^']*)'/.exec(result.js)![1];
        const tokens = value.split(' ');
        expect(tokens).to.have.length(4);
        // "on?active:visible" — условие "on" сохранено, оба класса заменены
        expect(tokens[0]).to.match(/^on\?[\w-]+:[\w-]+$/);
        expect(tokens[1]).to.not.equal('off');
        expect(tokens[2]).to.not.equal('plain');
        // "styled:cond" — маппится только класс (первая часть), условие сохранено
        expect(tokens[3]).to.match(/^[\w-]+:cond$/);
        expect(tokens[3].split(':')[0]).to.not.equal('styled');
        // В CSS шифруются классы, условия — нет
        expect(result.css).to.not.contain('.active ');
        expect(result.css).to.not.contain('.styled ');
        expect(result.css).to.contain('.cond ');
    });

    it('does not treat qsi-class as a class marker', () => {
        const js = `var t = qsi-class='foo'; var u = class='bar';`;
        const css = `.foo {} .bar {}`;
        const result = getEncryptedObject(js, css);

        expect(result.js).to.contain('foo');
        expect(result.js).to.not.contain('bar');
    });

    it('does not encrypt excluded classes', () => {
        encryptList.cssExcludeList.push('keep');
        const js = `var t = "class='keep secret'";`;
        const css = `.keep {} .secret {}`;
        const result = getEncryptedObject(js, css);

        expect(result.js).to.contain('keep');
        expect(result.css).to.contain('.keep ');
        expect(result.css).to.not.contain('.secret ');
        // Исключённые классы не попадают в артефакт маппинга
        expect(result.map).to.not.have.property('keep');
        expect(result.map).to.have.property('secret');
    });

    it('returns a map with every encrypted class (original name -> alias)', () => {
        encryptList.cssIncludeList.push('preset');
        const js = `var t = "class='btn btn-primary'"; var d = "qsi-cls='on?active:visible'";`;
        const css = `.btn {} .btn-primary {} .active {} .visible {} .preset {}`;
        const result = getEncryptedObject(js, css);

        // Ключи — исходные имена всех зашифрованных классов (включая include-пресет)
        expect(Object.keys(result.map).sort()).to.deep.equal(
            ['active', 'btn', 'btn-primary', 'preset', 'visible']);
        // Значения — псевдонимы, совпадающие с тем, что реально в CSS
        Object.entries(result.map).forEach(([cls, alias]) => {
            expect(alias).to.be.a('string').and.to.not.equal(cls);
            expect(result.css).to.contain('.' + alias);
            expect(result.css).to.not.contain('.' + cls + ' ');
        });
        // Артефакт сериализуется в JSON без потерь
        expect(JSON.parse(JSON.stringify(result.map))).to.deep.equal(result.map);
    });

    it('does not mutate cssIncludeList', () => {
        encryptList.cssIncludeList.push('preset');
        const js = `var t = "class='extra'";`;
        getEncryptedObject(js, '.preset {} .extra {}');
        expect(encryptList.cssIncludeList).to.deep.equal(['preset']);
    });

    it('replaces literals only in explicit class contexts when isJsCssProcess is on', () => {
        encryptList.cssIncludeList.push('btn');
        flags.flag.isJsCssProcess = true;
        const js = `el.className = "btn"; el.classList.add('btn'); el.setAttribute("class", "btn");`;
        const result = getEncryptedObject(js, '.btn {}');

        const alias = /\.[A-Za-z_][\w-]*/.exec(result.css)![0].slice(1);
        // Обе кавычки и все три контекста заменены на псевдоним
        expect(result.js).to.contain(`className = "${alias}"`);
        expect(result.js).to.contain(`classList.add('${alias}')`);
        expect(result.js).to.contain(`setAttribute("class", "${alias}")`);
    });

    it('replaces className += context but not className == comparison', () => {
        encryptList.cssIncludeList.push('btn');
        flags.flag.isJsCssProcess = true;
        const js = `el.className += "btn"; if (el.className == "btn") {}`;
        const result = getEncryptedObject(js, '.btn {}');

        const alias = result.map['btn'];
        // += — class-контекст: литерал заменён на псевдоним
        expect(result.js).to.contain(`className += "${alias}"`);
        // Сравнение (==) — не class-контекст: осталось без изменений
        expect(result.js).to.contain('className == "btn"');
    });

    it('does not replace unrelated literals outside class contexts (collateral)', () => {
        encryptList.cssIncludeList.push('module');
        flags.flag.isJsCssProcess = true;
        const js = `var t = "module"; var u = ".module"; el.className = "module";`;
        const result = getEncryptedObject(js, '.module {}');

        const alias = /\.[A-Za-z_][\w-]*/.exec(result.css)![0].slice(1);
        // Посторонние литералы (вне class-контекста) не тронуты
        expect(result.js).to.contain('"module"');
        expect(result.js).to.contain('".module"');
        // В class-контексте — заменён
        expect(result.js).to.contain(`className = "${alias}"`);
    });

    it('skips jsProcessExcludeList words even in class context', () => {
        encryptList.cssIncludeList.push('btn', 'keep');
        encryptList.jsProcessExcludeList.push('keep');
        flags.flag.isJsCssProcess = true;
        const js = `el.className = "keep"; el.classList.add("btn");`;
        const result = getEncryptedObject(js, '.keep {} .btn {}');

        // Исключённое слово не заменено, даже стоя в class-контексте
        expect(result.js).to.contain('className = "keep"');
        // Остальной класс в class-контексте заменён
        expect(result.js).to.contain(`classList.add("${result.map['btn']}")`);
    });

    it('replaces multiple arguments in classList calls', () => {
        encryptList.cssIncludeList.push('active', 'visible');
        flags.flag.isJsCssProcess = true;
        const js = `el.classList.add("active", "visible"); el.classList.toggle('active', cond);`;
        const result = getEncryptedObject(js, '.active {} .visible {}');

        expect(result.js).to.contain(
            `classList.add("${result.map['active']}", "${result.map['visible']}")`);
        // Не-строковый аргумент (идентификатор) не тронут
        expect(result.js).to.contain(`classList.toggle('${result.map['active']}', cond)`);
    });

    it('warns and leaves the bundle untouched when a marker quote is never closed', () => {
        // Открывающая кавычка не закрыта до конца бандла: основной маркерный
        // regex не матчит вовсе, отдельный детект должен выдать warning.
        const js = `var t = "class='foo bar; var u = "baz";`;
        const warnings: string[] = [];
        const originalWarn = console.warn;
        console.warn = (msg: string) => { warnings.push(msg); };
        const result = getEncryptedObject(js, '.foo {}');
        console.warn = originalWarn;

        expect(warnings.join('\n')).to.contain('незакрытая кавычка');
        // Бандл (включая остаток после незакрытой кавычки) возвращён как есть
        expect(result.js).to.equal(js);
        expect(Object.keys(result.map)).to.have.length(0);
    });

    it('handles an empty class attribute value without crashing', () => {
        const js = `var t = "class='';";`;
        const result = getEncryptedObject(js, '.foo {}');

        // Пустое значение — валидный маркер, но пустой класс не собирается
        expect(result.map).to.not.have.property('');
        expect(Object.keys(result.map)).to.have.length(0);
        // Значение без изменений
        expect(result.js).to.contain(`class=''`);
    });

    it('never produces an alias equal to a cssExcludeList name', () => {
        // 'c1dn9hjf' — естественный псевдоним класса 'cls132789'
        // (FNV-1a детерминирован); кладем его в exclude — фабрика алиасов
        // должна уйти на соль и никогда не выдать это имя.
        encryptList.cssExcludeList.push('c1dn9hjf');
        const js = `var t = "class='cls132789';";`;
        const css = `.cls132789 {} .c1dn9hjf {}`;
        const result = getEncryptedObject(js, css);

        expect(result.map['cls132789']).to.not.equal('c1dn9hjf');
        // Исключённое имя в CSS не тронуто
        expect(result.css).to.contain('.c1dn9hjf ');
        // Соль-алиас реально применён в CSS
        expect(result.css).to.not.contain('.cls132789 ');
        expect(result.css).to.contain('.' + result.map['cls132789'] + ' ');
    });

    it('salts the alias when two classes hash-collide (salt path)', () => {
        // 'cls132789' и 'cls729192' — коллидирующая FNV-1a пара: оба дают
        // базовый псевдоним 'c1dn9hjf'; второй класс должен уйти на соль.
        const js = `var t = "class='cls132789 cls729192';";`;
        const css = `.cls132789 {} .cls729192 {}`;
        const result = getEncryptedObject(js, css);

        expect(result.map['cls132789']).to.equal('c1dn9hjf');
        expect(result.map['cls729192']).to.not.equal('c1dn9hjf');
        expect(result.map['cls729192']).to.not.equal('cls729192');
        expect(result.css).to.contain('.c1dn9hjf ');
        expect(result.css).to.contain('.' + result.map['cls729192'] + ' ');
    });

    it('leaves CSS strings and comments untouched while replacing selectors', () => {
        const js = `var t = "class='foo';";`;
        const css = `.foo { content: ".foo"; } /* .foo */ .foo { color: red; }`;
        const result = getEncryptedObject(js, css);

        const alias = result.map['foo'];
        // Строка и комментарий — as-is
        expect(result.css).to.contain(`content: ".foo"`);
        expect(result.css).to.contain(`/* .foo */`);
        // Селекторы — заменены
        expect(result.css).to.not.contain('.foo {');
        expect(result.css).to.contain('.' + alias + ' {');
    });
});