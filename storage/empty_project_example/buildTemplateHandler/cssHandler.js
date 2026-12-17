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
        .replaceAll("\r", "")
        .replaceAll("\n", "")
        .replaceAll("  ", "")
        .replaceAll("\"", "'");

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

        jsFileStr = jsFileStr.replace(options.CSS_Marker, cssFileStr);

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
