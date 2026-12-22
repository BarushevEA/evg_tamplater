const fs = require('fs');
const path = require('path');
const env = require('./utils');
const appPath = require('../buildOptions/appPath');

const buildDir = env.getBuildDirPath();
const bundleName = appPath.buildFileName;
const title = bundleName.replace(/\.js$/, '');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="${bundleName}"></script>
</head>
<body>
</body>
</html>
`;

fs.mkdirSync(buildDir, {recursive: true});
fs.writeFileSync(path.join(buildDir, 'index.html'), html);
console.log('=> INDEX.HTML GENERATED');