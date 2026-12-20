const fs = require('fs');
const path = require('path');
const env = require('./utils');
const sass = require('sass');
const options = require('../buildOptions/templateOptions');
const encrypt = require('../buildOptions/cssEncryptList');
const flags = require('../buildOptions/flags');
const {getEncryptedObject} = require('./encryptClasses');

const cssPath = env.getCSSPath();
const buildFilePath = env.getBuildFilePath();

function handleCssStr(cssFileStr) {
    cssFileStr = cssFileStr.replaceAll("/*# sourceMappingURL=style.css.map */", "")
        .replaceAll("\r", "");
    // Минификация (удаление \n и двойных пробелов) только вне кавычек,
    // чтобы не ломать content:"..." и строковые значения. Кавычки не переписываем.
    cssFileStr = stripOutsideQuotes(cssFileStr);

    fs.readFile(buildFilePath, (error, data) => {
        handleError(error);
        console.log();
        console.log("=> CSS INJECTION START");
        const start = Date.now();

        let jsFileStr = data.toString();

        if (flags.flag.isCssEncrypt) {
            console.log("==> CSS ENCRYPTION START");
            console.log("cssExcludeList", encrypt.cssExcludeList);
            console.log("cssIncludeList", encrypt.cssIncludeList);
            console.log("isJsCssProcess", flags.flag.isJsCssProcess);
            const startTime = Date.now();
            const encryptedObj = getEncryptedObject(jsFileStr, cssFileStr);
            jsFileStr = encryptedObj.js;
            cssFileStr = encryptedObj.css;

            // Артефакт маппинга классов рядом с бандлом: builds/<app>/css-classes-map.json
            const mapPath = path.join(env.getBuildDirPath(), "css-classes-map.json");
            fs.writeFileSync(mapPath, JSON.stringify(encryptedObj.map, null, 2));
            console.log("==> CSS CLASSES MAP WRITTEN", mapPath);

            console.log("==> CSS ENCRYPTION FINISH", `${Date.now() - startTime} ms.`);
        }

        // Экранирование для безопасной вставки в двойной кавычковый JS-строковый литерал:
        // сначала backslash, затем двойная кавычка (иначе compiled CSS со "..." ломает бандл).
        cssFileStr = cssFileStr.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");

        // split/join вместо replace: replace интерпретирует $&/$'/$`/$1-$9 в строке замены
        jsFileStr = jsFileStr.split(options.CSS_Marker).join(cssFileStr);

        fs.writeFile(buildFilePath, jsFileStr, function (error) {
            handleError(error);
        });

        console.log("=> CSS INJECTION FINISH", `${Date.now() - start} ms.`);
    });
}

if (fs.existsSync(cssPath)) {
    console.log("CSS compile begin:", cssPath);

    fs.readFile(cssPath, (error, data) => {
        handleError(error);

        let cssFileStr = data.toString();
        handleCssStr(cssFileStr);
    });
} else {
    const scssPath = env.getSCSSPath();
    console.log("SCSS compile begin:", scssPath);

    try {
        const result = sass.compile(scssPath);
        let cssFileStr = result.css.toString();

        handleCssStr(cssFileStr);
    } catch (error) {
        handleError(error);
    }
}

function handleError(error) {
    if (error) {
        throw error;
    }
}

// Удаляет \n и двойные пробелы только вне кавыченных строк ('...' и "..."),
// поддерживая escape-последовательности. Кавычки и их содержимое не трогаются.
function stripOutsideQuotes(cssStr) {
    let result = "";
    let quote = null; // null | "'" | "\""
    for (let i = 0; i < cssStr.length; i++) {
        const ch = cssStr[i];
        if (quote) {
            result += ch;
            if (ch === "\\") {
                // Сохраняем escape-последовательность целиком
                if (i + 1 < cssStr.length) {
                    result += cssStr[i + 1];
                    i++;
                }
            } else if (ch === quote) {
                quote = null;
            }
        } else if (ch === "'" || ch === "\"") {
            quote = ch;
            result += ch;
        } else if (ch === "\n") {
            // пропускаем перевод строки
        } else if (ch === " " && cssStr[i + 1] === " ") {
            // пропускаем пару пробелов (аналог replaceAll("  ", ""))
            i++;
        } else {
            result += ch;
        }
    }
    return result;
}
