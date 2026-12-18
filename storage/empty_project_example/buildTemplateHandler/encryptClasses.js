const encrypt = require('../buildOptions/cssEncryptList');
const flags = require('../buildOptions/flags');

// Детерминированный псевдоним: фиксированный префикс + base36 от хэша имени
// класса (FNV-1a 32-bit). Без Math.random / getSymbols: одно и то же имя
// класса всегда получает один и тот же псевдоним.
const ALIAS_PREFIX = 'c';

function hashString(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash >>> 0;
}

function createAliasFactory() {
    const aliasToClass = new Map();

    return function getAlias(className) {
        let alias = ALIAS_PREFIX + hashString(className).toString(36);
        let salt = 0;
        // Коллизия хэша: детерминированный ре-хэш с солью, пока псевдоним уникален.
        while (aliasToClass.has(alias) && aliasToClass.get(alias) !== className) {
            alias = ALIAS_PREFIX + hashString(className + '#' + salt).toString(36);
            salt++;
        }
        aliasToClass.set(alias, className);
        return alias;
    };
}

// Маркеры атрибутов: обе кавычки; (?<![\w-]) не даёт сматчить qsi-class и т.п.
const CLASS_ATTR_RE = /(?<![\w-])class\s*=\s*(['"])([\s\S]*?)\1/g;
const QSI_CLS_ATTR_RE = /(?<![\w-])qsi-cls\s*=\s*(['"])([\s\S]*?)\1/g;
// Идентификатор после точки в CSS-селекторе.
const CSS_SELECTOR_RE = /\.([A-Za-z_][\w-]*)/g;

// Ветка isJsCssProcess: контекстная замена — только явные class-контексты.
// DOM-имена свойств (className, classList, setAttribute) не минифицируются,
// поэтому контекст в бандле надёжен. (?<![\w-]) отсекает myClassName и т.п.
const JS_CLASS_NAME_RE = /(?<![\w-])className(\s*=\s*)(['"])([A-Za-z_][\w-]*)\2/g;
const JS_CLASS_LIST_RE = /(?<![\w-])classList\.(add|remove|toggle|contains)\(([^)]*)\)/g;
const JS_SET_ATTR_RE = /(?<![\w-])setAttribute\(\s*(['"])class\1\s*,\s*(['"])([A-Za-z_][\w-]*)\2/g;
// Целый строковый литерал (обе кавычки) — для замены аргументов classList.
const JS_LITERAL_RE = /(['"])([A-Za-z_][\w-]*)\1/g;

// Токен qsi-cls: "?a:b" -> [a, b], "a:b" -> [a], "plain" -> [plain].
function parseClsBlock(block) {
    if (!block) return [];
    if (block.includes('?')) {
        return block.split('?')[1].split(':').filter(Boolean);
    }
    if (block.includes(':')) {
        const cls = block.split(':')[0];
        return cls ? [cls] : [];
    }
    return [block];
}

// Мапит имена классов внутри значения qsi-cls, сохраняя синтаксис ?/:.
function mapClsValue(value, map) {
    return value.split(' ').map(block => {
        if (!block) return block;
        if (block.includes('?')) {
            const qIndex = block.indexOf('?');
            const head = block.slice(0, qIndex + 1);
            const rest = block.slice(qIndex + 1)
                .split(':')
                .map(cls => map.get(cls) || cls)
                .join(':');
            return head + rest;
        }
        if (block.includes(':')) {
            const parts = block.split(':');
            parts[0] = map.get(parts[0]) || parts[0];
            return parts.join(':');
        }
        return map.get(block) || block;
    }).join(' ');
}

function mapClassValue(value, map) {
    return value.split(' ').map(cls => map.get(cls) || cls).join(' ');
}

// Заменяет только значение атрибута (хвост match), сохраняя остальную часть.
function replaceAttrValue(match, quote, value, mapper) {
    const mapped = mapper(value);
    if (mapped === value) return match;
    const tail = quote + value + quote;
    return match.slice(0, match.length - tail.length) + quote + mapped + quote;
}

// Списки классов (buildOptions/cssEncryptList.js):
// - cssIncludeList — пресет классов, которые ВСЕГДА шифруются, даже если
//   маркеров class/qsi-cls с ними нет в бандле (например, классы, которые
//   добавляются динамически из стороннего кода).
// - cssExcludeList — классы, которые НИКОГДА не шифруются: сторонние
//   (bootstrap и т.п.), глобальные утилитарные классы, классы-маркеры.
//   Приоритет у exclude: имя из exclude не шифруется, даже если есть в include.
// - jsProcessExcludeList — слова, которые никогда не заменяются в ветке
//   isJsCssProcess (умная контекстная замена), даже стоя в class-контексте.
function getEncryptedObject(jsFileStr, cssFileStr) {
    // Работаем с копией: cssIncludeList не мутируется in place.
    const classes = Array.isArray(encrypt.cssIncludeList) ? [...encrypt.cssIncludeList] : [];
    const excludeList = Array.isArray(encrypt.cssExcludeList) ? encrypt.cssExcludeList : [];

    const pushToClasses = (cls) => {
        if (cls && classes.indexOf(cls) === -1 && excludeList.indexOf(cls) === -1) {
            classes.push(cls);
        }
    };

    // Сбор классов из qsi-cls маркеров (независимый проход, обе кавычки).
    let match;
    QSI_CLS_ATTR_RE.lastIndex = 0;
    while ((match = QSI_CLS_ATTR_RE.exec(jsFileStr)) !== null) {
        match[2].split(' ').forEach(block => {
            parseClsBlock(block).forEach(pushToClasses);
        });
    }

    // Сбор классов из class маркеров (отдельный проход — не зависит от порядка).
    CLASS_ATTR_RE.lastIndex = 0;
    while ((match = CLASS_ATTR_RE.exec(jsFileStr)) !== null) {
        match[2].split(' ').forEach(pushToClasses);
    }

    // Детерминированная карта псевдонимов.
    const map = new Map();
    const getAlias = createAliasFactory();
    classes.forEach(cls => {
        if (excludeList.indexOf(cls) === -1) {
            map.set(cls, getAlias(cls));
        }
    });

    // CSS: замена целых идентификаторов после "." в селекторах.
    cssFileStr = cssFileStr.replace(CSS_SELECTOR_RE, (selector, cls) =>
        map.has(cls) ? '.' + map.get(cls) : selector);

    // JS: замена значений атрибутов по токенам целиком (без подстрочных коллизий).
    QSI_CLS_ATTR_RE.lastIndex = 0;
    jsFileStr = jsFileStr.replace(QSI_CLS_ATTR_RE, (attr, quote, value) =>
        replaceAttrValue(attr, quote, value, val => mapClsValue(val, map)));

    CLASS_ATTR_RE.lastIndex = 0;
    jsFileStr = jsFileStr.replace(CLASS_ATTR_RE, (attr, quote, value) =>
        replaceAttrValue(attr, quote, value, val => mapClassValue(val, map)));

    // Ветка isJsCssProcess: контекстная замена литералов только в явных
    // class-контекстах (className =, classList.add/remove/toggle/contains,
    // setAttribute("class", …)); обе кавычки. Слова из jsProcessExcludeList
    // не заменяются никогда; замена только если класс есть в map.
    if (flags.flag.isJsCssProcess) {
        const jsExclude = Array.isArray(encrypt.jsProcessExcludeList) ? encrypt.jsProcessExcludeList : [];

        // Псевдоним для литерала; если слово исключено или класса нет в map —
        // исходный литерал возвращается без изменений.
        const aliasLiteral = (literal, cls) => {
            if (jsExclude.indexOf(cls) !== -1 || !map.has(cls)) return literal;
            const quote = literal.charAt(0);
            return quote + map.get(cls) + quote;
        };

        // className = "cls"
        JS_CLASS_NAME_RE.lastIndex = 0;
        jsFileStr = jsFileStr.replace(JS_CLASS_NAME_RE, (match, eq, quote, cls) => {
            const tail = quote + cls + quote;
            return match.slice(0, match.length - tail.length) + aliasLiteral(tail, cls);
        });

        // classList.add/remove/toggle/contains("a", "b", ...)
        JS_CLASS_LIST_RE.lastIndex = 0;
        jsFileStr = jsFileStr.replace(JS_CLASS_LIST_RE, (match, method, args) => {
            const newArgs = args.replace(JS_LITERAL_RE, (literal, quote, cls) =>
                aliasLiteral(literal, cls));
            return match.slice(0, match.length - args.length - 1) + newArgs + ')';
        });

        // setAttribute("class", "cls")
        JS_SET_ATTR_RE.lastIndex = 0;
        jsFileStr = jsFileStr.replace(JS_SET_ATTR_RE, (match, attrQuote, quote, cls) => {
            const tail = quote + cls + quote;
            return match.slice(0, match.length - tail.length) + aliasLiteral(tail, cls);
        });
    }

    map.forEach((alias, cls) => {
        console.log(`[.${cls}]`, `encrypt to => [.${alias}]`);
    });

    return {
        js: jsFileStr,
        css: cssFileStr,
        // Plain object (старое имя → псевдоним) для артефакта
        // builds/<app>/css-classes-map.json — только зашифрованные классы.
        map: Object.fromEntries(map),
    };
}

exports.getEncryptedObject = getEncryptedObject;