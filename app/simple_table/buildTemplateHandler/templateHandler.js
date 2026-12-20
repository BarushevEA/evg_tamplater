const fs = require('fs');
const env = require('./utils');
const options = require('../buildOptions/templateOptions');
const {cpSync} = require("fs");
const {injectTemplates} = require("../../../libs/js/custom_element/injectTemplates");

const buildFilePath = env.getBuildFilePath();
const htmlTemplates = options.htmlTemplates;
const assetsPath = env.getAssetsPath();

fs.rmSync(assetsPath, {recursive: true, force: true});
fs.mkdirSync(assetsPath);
cpSync(env.getAssetsDirPath(), assetsPath, {recursive: true, force: true});

console.log(buildFilePath);

fs.readFile(buildFilePath, (error, data) => {
    handleError(error);
    console.log();
    console.log("=> TEMPLATE INJECTION START");
    console.log(htmlTemplates);
    const start = Date.now();

    let jsFileStr = data.toString();

    // Single-pass prefix-safe injection: one regex over all markers,
    // so markers that are prefixes of each other cannot corrupt the bundle.
    jsFileStr = injectTemplates(jsFileStr, htmlTemplates, env.getTemplatePath);

    fs.writeFile(buildFilePath, jsFileStr, (error) => handleError(error));
    console.log("=> TEMPLATE INJECTION FINISH", `${Date.now() - start} ms.`);
});

function handleError(error) {
    if (error) throw error;
}
