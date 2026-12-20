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
const INJECT_TEMPLATES_SRC = path.join(REPO_ROOT, 'libs', 'js', 'custom_element', 'injectTemplates.js');

const FIXTURE_ROOT_HTML = path.join(FIXTURE_APP, 'src', 'modules', 'elements', 'root.html');

// Minimal webpack-style bundle stub carrying both pipeline markers.
const BUNDLE_STUB = 'var rootTemplate="APP_EXAMPLE_____ROOT";var cssStyle="APP_EXAMPLE_____STYLE";';

// The pipeline scripts are side-effect only (they run on require and export nothing),
// so we mirror the real app/counter layout under test/fixtures/pipeline and execute
// them in a child process. getStringFromFile is required by templateHandler through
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
    copyFileSync(
        INJECT_TEMPLATES_SRC,
        path.join(FIXTURE_ROOT, 'libs', 'js', 'custom_element', 'injectTemplates.js'),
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

    describe('templateHandler', () => {
        before(() => {
            resetFixture();
            runScript('templateHandler.js');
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
            runScript('templateHandler.js');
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
            runScript('templateHandler.js');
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

    describe('templateHandler with replacement patterns', () => {
        const ORIGINAL_ROOT_HTML = readFileSync(FIXTURE_ROOT_HTML, 'utf8');

        before(() => {
            resetFixture();
            writeFileSync(FIXTURE_ROOT_HTML, "<div class=\"p\">$& $' $` $1</div>\n");
            runScript('templateHandler.js');
        });

        after(() => {
            writeFileSync(FIXTURE_ROOT_HTML, ORIGINAL_ROOT_HTML);
        });

        it('injects $&/$\'/$`/$1 patterns byte-for-byte (no replacement-pattern interpretation)', () => {
            const bundle = readBundle();
            // getStringFromFile rewrites ' -> &#39;, so $' appears as $&#39;.
            // With String.replace, $& would expand to the marker itself, $' to the
            // text after the marker and $` to the text before it — none of that here.
            expect(bundle).to.contain("<div class='p'>$& $&#39; $` $1</div>");
        });
    });

    describe('cssHandler quote-aware stripping', () => {
        const STYLE_SCSS_PATH = path.join(FIXTURE_APP, 'src', 'modules', 'css', 'style.scss');
        const ORIGINAL_STYLE_SCSS = readFileSync(STYLE_SCSS_PATH, 'utf8');

        before(() => {
            resetFixture();
            patchFlags(false);
            writeFileSync(
                STYLE_SCSS_PATH,
                '.widget {\n' +
                '  content: "a  b";\n' +
                '  color: red;\n' +
                '}\n' +
                '\n' +
                '.btn::after {\n' +
                '  content: \'say "hi"  ok\';\n' +
                '}\n' +
                '\n' +
                '.quote {\n' +
                '  content: "test \\"quoted\\"";\n' +
                '}\n',
            );
            runScript('templateHandler.js');
            runScript('cssHandler.js');
        });

        after(() => {
            writeFileSync(STYLE_SCSS_PATH, ORIGINAL_STYLE_SCSS);
        });

        it('preserves quoted content: quotes, escapes and inner double spaces survive', () => {
            const bundle = readBundle();
            // The compiled CSS is escaped before injection (backslashes first, then
            // double quotes), so every " inside the CSS appears as \" in the bundle.
            expect(bundle).to.contain('content: \\"a  b\\"');
            // Single-quoted value (sass keeps single quotes when content has ").
            expect(bundle).to.contain('content: \'say \\"hi\\"  ok\'');
            // Escaped quotes: sass unescapes to 'test "quoted"', quotes preserved and escaped.
            expect(bundle).to.contain("'test \\\"quoted\\\"'");
        });

        it('still strips newlines and double spaces outside quotes', () => {
            const bundle = readBundle();
            expect(bundle).to.not.contain('\n');
            expect(bundle).to.contain('.widget');
            expect(bundle).to.contain('.btn');
        });
    });

    describe('cssHandler escapes double quotes for JS string injection', () => {
        const STYLE_SCSS_PATH = path.join(FIXTURE_APP, 'src', 'modules', 'css', 'style.scss');
        const ORIGINAL_STYLE_SCSS = readFileSync(STYLE_SCSS_PATH, 'utf8');

        before(() => {
            resetFixture();
            patchFlags(false);
            writeFileSync(
                STYLE_SCSS_PATH,
                '.widget {\n' +
                '  background: url("assets/x.png");\n' +
                '  color: red;\n' +
                '}\n',
            );
            runScript('templateHandler.js');
            runScript('cssHandler.js');
        });

        after(() => {
            writeFileSync(STYLE_SCSS_PATH, ORIGINAL_STYLE_SCSS);
        });

        it('injects url("...") with escaped double quotes so the bundle string is not broken', () => {
            const bundle = readBundle();
            // Escaped form: every " inside the CSS becomes \" in the injected literal.
            expect(bundle).to.contain('url(\\"assets/x.png\\")');
            // The raw (unescaped) form must be gone — it would terminate the
            // cssStyle string literal early and break the bundle.
            expect(bundle).to.not.contain('url("assets/x.png")');
            // The bundle must remain a valid JS string literal: before the fix the
            // raw " broke the literal and the trailing text was a syntax error.
            expect(() => new Function(bundle)).to.not.throw();
        });
    });

    describe('injectTemplates prefix-overlap regression', () => {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const {injectTemplates} = require('../libs/js/custom_element/injectTemplates');

        const TMP_DIR = path.join(FIXTURE_ROOT, 'inject-templates');
        // MARKER_TASK is a prefix of MARKER_TASK_LIST and MARKER_TASK_CONTROLS —
        // the exact shape that corrupted bundles under the old sequential
        // split(marker).join(template) approach (home_organizer).
        const MARKERS = {
            'APP_EXAMPLE_____MARKER_TASK': 'task.html',
            'APP_EXAMPLE_____MARKER_TASK_LIST': 'taskList.html',
            'APP_EXAMPLE_____MARKER_TASK_CONTROLS': 'taskControls.html',
        };

        before(() => {
            rmSync(TMP_DIR, {recursive: true, force: true});
            mkdirSync(TMP_DIR, {recursive: true});
            writeFileSync(path.join(TMP_DIR, 'task.html'), '<div>task body</div>\n');
            writeFileSync(path.join(TMP_DIR, 'taskList.html'), '<ul>task list body</ul>\n');
            writeFileSync(path.join(TMP_DIR, 'taskControls.html'), '<nav>task controls body</nav>\n');
        });

        after(() => {
            rmSync(TMP_DIR, {recursive: true, force: true});
        });

        it('replaces each prefix-overlapping marker with its own template', () => {
            const bundle =
                'var a="APP_EXAMPLE_____MARKER_TASK";' +
                'var b="APP_EXAMPLE_____MARKER_TASK_LIST";' +
                'var c="APP_EXAMPLE_____MARKER_TASK_CONTROLS";';

            const result = injectTemplates(bundle, MARKERS, (fileName: string) => path.join(TMP_DIR, fileName));

            expect(result).to.contain('<div>task body</div>');
            expect(result).to.contain('<ul>task list body</ul>');
            expect(result).to.contain('<nav>task controls body</nav>');
            // Each marker sits in its own variable — no cross-contamination.
            expect(result).to.contain('var a="<div>task body</div>"');
            expect(result).to.contain('var b="<ul>task list body</ul>"');
            expect(result).to.contain('var c="<nav>task controls body</nav>"');
        });

        it('leaves no marker literal behind (output is not self-referencing)', () => {
            const bundle = 'var a="APP_EXAMPLE_____MARKER_TASK";var b="APP_EXAMPLE_____MARKER_TASK_LIST";';

            const result = injectTemplates(bundle, MARKERS, (fileName: string) => path.join(TMP_DIR, fileName));

            // No marker key survives, so nothing can re-trigger injection.
            for (const marker of Object.keys(MARKERS)) {
                expect(result).to.not.contain(marker);
            }
            // The bundle stays a valid JS string literal.
            expect(() => new Function(result)).to.not.throw();
        });

        it('returns the bundle unchanged for an empty htmlTemplates map without throwing', () => {
            const bundle = 'var a="APP_EXAMPLE_____MARKER_TASK";';
            let callbackInvoked = false;

            const result = injectTemplates(bundle, {}, (fileName: string) => {
                callbackInvoked = true;
                return path.join(TMP_DIR, fileName);
            });

            // An empty map must be a safe no-op: an empty regex would match
            // the empty string at every position and call the callback with
            // undefined — the guard returns the input untouched instead.
            expect(result).to.equal(bundle);
            expect(callbackInvoked).to.equal(false);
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