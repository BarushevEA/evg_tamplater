import {expect} from 'chai';
import {execFileSync} from 'child_process';
import {
    cpSync,
    rmSync,
    mkdirSync,
    writeFileSync,
    readFileSync,
    existsSync,
    readdirSync,
    copyFileSync,
} from 'fs';
import * as path from 'path';

const REPO_ROOT = path.join(__dirname, '..');
const FIXTURE_ROOT = path.join(__dirname, 'fixtures', 'pipeline');
const FIXTURE_APP = path.join(FIXTURE_ROOT, 'app', 'counter');
const BUNDLE_PATH = path.join(FIXTURE_ROOT, 'builds', 'counter', 'counter.js');
const ASSETS_PATH = path.join(FIXTURE_ROOT, 'builds', 'counter', 'assets');

const COUNTER_HANDLER_SRC = path.join(REPO_ROOT, 'app', 'counter', 'buildTemplateHandler');
const COUNTER_OPTIONS_SRC = path.join(REPO_ROOT, 'app', 'counter', 'buildOptions');
const GET_STRING_SRC = path.join(REPO_ROOT, 'libs', 'js', 'custom_element', 'getStringFromFile.js');

const FIXTURE_ROOT_HTML = path.join(FIXTURE_APP, 'src', 'modules', 'elements', 'root.html');

// Minimal webpack-style bundle stub carrying both pipeline markers.
const BUNDLE_STUB = 'var rootTemplate="APP_EXAMPLE_____ROOT";var cssStyle="APP_EXAMPLE_____STYLE";';

// The pipeline scripts are side-effect only (they run on require and export nothing),
// so we mirror the real app/counter layout under test/fixtures/pipeline and execute
// them in a child process. getStringFromFile is required by tamplateHandler through
// `../../../libs/...`, hence the libs/ mirror as well.
function resetFixture(): void {
    rmSync(path.join(FIXTURE_ROOT, 'builds'), {recursive: true, force: true});
    rmSync(path.join(FIXTURE_APP, 'buildTemplateHandler'), {recursive: true, force: true});
    rmSync(path.join(FIXTURE_APP, 'buildOptions'), {recursive: true, force: true});
    rmSync(path.join(FIXTURE_ROOT, 'libs'), {recursive: true, force: true});

    cpSync(COUNTER_HANDLER_SRC, path.join(FIXTURE_APP, 'buildTemplateHandler'), {recursive: true});
    cpSync(COUNTER_OPTIONS_SRC, path.join(FIXTURE_APP, 'buildOptions'), {recursive: true});

    mkdirSync(path.join(FIXTURE_ROOT, 'libs', 'js', 'custom_element'), {recursive: true});
    copyFileSync(
        GET_STRING_SRC,
        path.join(FIXTURE_ROOT, 'libs', 'js', 'custom_element', 'getStringFromFile.js'),
    );

    mkdirSync(path.join(FIXTURE_ROOT, 'builds', 'counter'), {recursive: true});
    writeFileSync(BUNDLE_PATH, BUNDLE_STUB);
}

function cleanupFixture(): void {
    rmSync(path.join(FIXTURE_ROOT, 'builds'), {recursive: true, force: true});
    rmSync(path.join(FIXTURE_APP, 'buildTemplateHandler'), {recursive: true, force: true});
    rmSync(path.join(FIXTURE_APP, 'buildOptions'), {recursive: true, force: true});
    rmSync(path.join(FIXTURE_ROOT, 'libs'), {recursive: true, force: true});
}

function runScript(scriptName: string): void {
    const scriptPath = path.join(FIXTURE_APP, 'buildTemplateHandler', scriptName);
    // process.execPath = the node binary running mocha, so the spawn does not depend on PATH.
    execFileSync(process.execPath, [scriptPath], {stdio: 'pipe'});
}

function patchFlags(isCssEncrypt: boolean): void {
    const flagsPath = path.join(FIXTURE_APP, 'buildOptions', 'flags.js');
    writeFileSync(
        flagsPath,
        'exports.flag = {\n' +
        '    isCssEncrypt: ' + isCssEncrypt + ',\n' +
        '    isJsCssProcess: true,\n' +
        '};\n' +
        'exports.cssPrefixLength = 8;\n',
    );
}

function readBundle(): string {
    return readFileSync(BUNDLE_PATH, 'utf8');
}

function extractAttr(bundle: string, attr: string): string {
    const match = bundle.match(new RegExp(attr + "='([^']+)'"));
    expect(match, attr + " attribute present").to.not.equal(null);
    return (match as RegExpMatchArray)[1];
}

describe('BuildPipeline', () => {

    after(() => {
        cleanupFixture();
    });

    describe('getStringFromFile', () => {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const {getStringFromFile} = require('../libs/js/custom_element/getStringFromFile');

        it('converts {{count}} to <qsi-bind>count</qsi-bind>', () => {
            const result = getStringFromFile(FIXTURE_ROOT_HTML);
            expect(result).to.contain('<qsi-bind>count</qsi-bind>');
        });

        it('minifies: strips newlines and double quotes, keeps single-quoted attrs', () => {
            const result = getStringFromFile(FIXTURE_ROOT_HTML);
            expect(result).to.not.contain('\n');
            expect(result).to.not.contain('"');
            expect(result).to.contain("class='widget'");
        });
    });

    describe('tamplateHandler', () => {
        before(() => {
            resetFixture();
            runScript('tamplateHandler.js');
        });

        it('replaces the ROOT marker with the minified template', () => {
            const bundle = readBundle();
            expect(bundle).to.not.contain('APP_EXAMPLE_____ROOT');
            expect(bundle).to.contain('<qsi-bind>count</qsi-bind>');
        });

        it('copies assets into the build directory', () => {
            expect(existsSync(ASSETS_PATH)).to.equal(true);
            expect(readdirSync(ASSETS_PATH)).to.contain('logo.svg');
        });
    });

    describe('cssHandler', () => {
        before(() => {
            resetFixture();
            patchFlags(false);
            runScript('tamplateHandler.js');
            runScript('cssHandler.js');
        });

        it('compiles SCSS and injects it at the CSS marker', () => {
            const bundle = readBundle();
            expect(bundle).to.not.contain('APP_EXAMPLE_____STYLE');
            expect(bundle).to.contain('.widget');
            expect(bundle).to.contain('.btn');
        });

        it('injects minified CSS (no newlines)', () => {
            const bundle = readBundle();
            expect(bundle).to.not.contain('\n');
        });
    });

    describe('cssHandler with encryption', () => {
        before(() => {
            resetFixture();
            patchFlags(true);
            runScript('tamplateHandler.js');
            runScript('cssHandler.js');
        });

        it('encrypts class names consistently in JS and CSS', () => {
            const bundle = readBundle();

            // Original class names are gone from both the JS attributes and the CSS.
            expect(bundle).to.not.contain("class='widget'");
            expect(bundle).to.not.contain("qsi-cls='btn'");
            expect(bundle).to.not.contain('.widget ');
            expect(bundle).to.not.contain('.btn ');

            const encWidget = extractAttr(bundle, 'class');
            const encBtn = extractAttr(bundle, 'qsi-cls');

            // Shape: deterministic alias = 'c' prefix + FNV-1a hash in base36 (1-7 chars).
            expect(encWidget).to.match(/^c[0-9a-z]{1,7}$/);
            expect(encBtn).to.match(/^c[0-9a-z]{1,7}$/);
            expect(encWidget).to.not.equal('widget');
            expect(encBtn).to.not.equal('btn');

            // Consistency: the very same encrypted names appear as CSS selectors.
            expect(bundle).to.contain('.' + encWidget);
            expect(bundle).to.contain('.' + encBtn);
        });
    });

    describe('utils.getSymbols', () => {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const {getSymbols} = require('../app/counter/buildTemplateHandler/utils');

        it('returns a string of the requested length from the allowed charset', () => {
            const result = getSymbols(8);
            expect(result).to.have.length(8);
            expect(result).to.match(/^[A-Za-z0-9_-]{8}$/);
        });
    });
});