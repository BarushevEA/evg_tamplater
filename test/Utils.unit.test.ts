import {expect} from 'chai';
import {parseCssBlock} from '../libs/utils/cssParser';

describe('Utils', () => {

    describe('cssParser', () => {
        it('parses a typical CSS block with selector', () => {
            const result = parseCssBlock('.class { color: red; font-size: 12px; }');
            expect(result.color).to.equal('red');
            expect(result.fontSize).to.equal('12px');
        });

        it('returns empty object for empty input', () => {
            const result = parseCssBlock('');
            expect(result).to.deep.equal({});
        });

        it('parses rules without brackets', () => {
            const result = parseCssBlock('color: red; font-size: 12px;');
            expect(result.color).to.equal('red');
            expect(result.fontSize).to.equal('12px');
        });

        it('converts kebab-case to camelCase', () => {
            const result = parseCssBlock('.x { background-color: blue; }');
            expect(result.backgroundColor).to.equal('blue');
        });
    });

    describe('idGenerator', () => {
        let idGen: any;
        let savedWindow: PropertyDescriptor | undefined;
        let savedDocument: PropertyDescriptor | undefined;

        before(() => {
            savedWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
            savedDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');

            Object.defineProperty(globalThis, 'window', {
                value: {
                    crypto: {
                        getRandomValues: (arr: Uint8Array) => {
                            for (let i = 0; i < arr.length; i++) {
                                arr[i] = Math.floor(Math.random() * 256);
                            }
                            return arr;
                        },
                    },
                },
                configurable: true,
                writable: true,
            });
            Object.defineProperty(globalThis, 'document', {
                value: {},
                configurable: true,
                writable: true,
            });

            idGen = require('../libs/utils/idGenerator');
        });

        after(() => {
            if (savedWindow) {
                Object.defineProperty(globalThis, 'window', savedWindow);
            } else {
                delete (globalThis as any).window;
            }
            if (savedDocument) {
                Object.defineProperty(globalThis, 'document', savedDocument);
            } else {
                delete (globalThis as any).document;
            }
        });

        it('generates hex string of default length 32', () => {
            const id: string = idGen.generateId();
            expect(id).to.have.length(32);
            expect(id).to.match(/^[0-9a-f]+$/);
        });

        it('generates unique ids', () => {
            const id1: string = idGen.generateId();
            const id2: string = idGen.generateId();
            expect(id1).to.not.equal(id2);
        });

        it('setIdLength changes the id length (even and odd)', () => {
            idGen.setIdLength(8);
            expect(idGen.generateId()).to.have.length(8);

            idGen.setIdLength(7);
            expect(idGen.generateId()).to.have.length(8);

            idGen.setIdLength(32);
        });
    });

    describe('isMobile', () => {
        function loadIsMobile(userAgent: string, platform: string = ''): boolean {
            const paths = [
                require.resolve('../libs/utils/isMobile'),
                require.resolve('../libs/env/browserVariables'),
            ];
            for (const p of paths) delete require.cache[p];

            const saved = {
                navigator: Object.getOwnPropertyDescriptor(globalThis, 'navigator'),
                window: Object.getOwnPropertyDescriptor(globalThis, 'window'),
                document: Object.getOwnPropertyDescriptor(globalThis, 'document'),
            };

            Object.defineProperty(globalThis, 'navigator', {
                value: {userAgent, platform},
                configurable: true,
                writable: true,
            });
            Object.defineProperty(globalThis, 'window', {
                value: {},
                configurable: true,
                writable: true,
            });
            Object.defineProperty(globalThis, 'document', {
                value: {},
                configurable: true,
                writable: true,
            });

            try {
                const {isMobile} = require('../libs/utils/isMobile');
                return isMobile;
            } finally {
                for (const [key, descriptor] of Object.entries(saved)) {
                    if (descriptor) {
                        Object.defineProperty(globalThis, key, descriptor);
                    } else {
                        delete (globalThis as any)[key];
                    }
                }
            }
        }

        it('returns false for desktop user agent', () => {
            const result = loadIsMobile(
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ' +
                'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'MacIntel',
            );
            expect(result).to.equal(false);
        });

        it('returns true for mobile user agent (iPhone)', () => {
            const result = loadIsMobile(
                'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) ' +
                'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
                'iPhone',
            );
            expect(result).to.equal(true);
        });
    });

    describe('AppInfo', () => {
        it('constructor sets name and version', () => {
            const {AppInfo} = require('../libs/utils/appInfo');
            const info = new AppInfo('TestApp', 1, 2, 3);
            expect(info.name).to.equal('TestApp');
            expect(info.version).to.equal('1.2.3');
        });

        it('description returns uppercase formatted string', () => {
            const {AppInfo} = require('../libs/utils/appInfo');
            const info = new AppInfo('TestApp', 1, 0, 0);
            expect(info.description).to.equal('[TESTAPP VERSION: 1.0.0]');
        });
    });

    describe('utils', () => {
        it('utilsInfoInit and getAppInfo round-trip', () => {
            const {AppInfo} = require('../libs/utils/appInfo');
            const {getAppInfo} = require('../libs/utils/utils');
            const info = new AppInfo('RoundTrip', 1, 0, 0);
            expect(getAppInfo()).to.equal(info);
        });

        it('b64DecodeUnicode decodes base64 to string', () => {
            const {b64DecodeUnicode} = require('../libs/utils/utils');
            expect(b64DecodeUnicode('SGVsbG8=')).to.equal('Hello');
        });
    });
});