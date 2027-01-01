import * as path from 'path';
import * as fs from 'fs';
import { expect } from 'chai';
import { smokePage } from './cdp';
import {
  CATEGORIES,
  ILocalizedSeedText,
  PRODUCTS,
  USERS,
} from '../app/zoostore_test_project/src/modules/env/mockData';

// catalogTxt cannot be imported statically: the Languages sources import
// "qusi/libs/elements/AppLocalization/*", and the app-local qusi package's
// exports map rejects extensionless subpaths under ts-node (MODULE_NOT_FOUND
// on location). Redirect those specifiers to the repo libs sources — the
// same files webpack resolves at build time — before requiring the module.
// require('module') (not `import * as Module`) because Node 24 exposes the
// CJS module namespace as getter-only.
const resolveQusiLib = (request: string): string | null => {
  if (!request.startsWith('qusi/libs/')) return null;
  // request.slice('qusi/'.length) keeps the "libs/..." prefix, so join it
  // against the repo root (e2e/..), not against libs/ again.
  const candidate = path.join(
    __dirname,
    '..',
    `${request.slice('qusi/'.length)}.ts`
  );
  return fs.existsSync(candidate) ? candidate : null;
};
const nodeModule: any = require('module');
const originalResolveFilename = nodeModule._resolveFilename;
nodeModule._resolveFilename = function (request: string, ...rest: any[]) {
  const redirected = resolveQusiLib(request);
  if (redirected) return redirected;
  return originalResolveFilename.apply(this, [request, ...rest]);
};
const { catalogTxt, cartTxt } = require('../app/zoostore_test_project/src/modules/env/Languages');

// Seed name/description are ILocalizedSeedText (EN/UA/RU). The initial
// locale is navigator-derived when localStorage is empty (fresh CDP
// profile: uk-UA -> UA), so EN-assuming tests must call ensureEnglish()
// first; every rendered-text expectation must resolve through pick() --
// never use .name/.description as a string.
const pick = (text: ILocalizedSeedText, locale: 'EN' | 'UA' | 'RU'): string =>
  text[locale] ?? text.EN ?? text.RU ?? '';

// catalogTxt entries are ILocalizedText (optional EN/HE/UA/RU keys), so they
// are not assignable to ILocalizedSeedText; resolve with the same fallback
// chain through a loose record type instead of hardcoding any string.
const pickCatalogTxt = (
  text: Record<string, string | undefined>,
  locale: 'EN' | 'UA' | 'RU'
): string => text[locale] ?? text.EN ?? text.RU ?? '';

describe('zoostore_test_project e2e (CDP)', () => {
  const url =
    'file://' +
    path.join(__dirname, '..', 'builds', 'zoostore_test_project', 'index.html');
  const screenshotDir = path.join(__dirname, '..', 'tmp', 'e2e-screenshots');

  // The app uses BROWSER_ROUTING.HIDDEN (no History API) and the bundle is a
  // self-contained IIFE, so routing is driven through the QSI_ROUTE test hook
  // exposed by app/zoostore_test_project/src/index.ts. The helper THROWS if
  // navigation does not take effect — no silent failures.
  const navigateToRoute = (command: string, pageTag: string) => {
    return async (session: any) => {
      const expression = `(() => {
        if (!window.QSI_ROUTE) {
          throw new Error('QSI_ROUTE test hook is not available on window');
        }
        window.QSI_ROUTE().SHOW_PAGE('${command}');
        return !!document.querySelector('${pageTag}');
      })()`;
      const response = await session.send('Runtime.evaluate', {
        expression,
        returnByValue: true,
      });
      if (response && response.result && response.result.exceptionDetails) {
        const details = response.result.exceptionDetails;
        const text =
          details.text ||
          (details.exception && details.exception.description) ||
          'unknown exception';
        throw new Error(`Navigation to ${command} failed: ${text}`);
      }
      const value =
        response && response.result && response.result.result
          ? response.result.result.value
          : null;
      if (value !== true) {
        throw new Error(
          `Navigation to ${command} did not take effect: <${pageTag}> not found in DOM`
        );
      }
    };
  };

  // --- Interactive (DOM-click) helpers -------------------------------------
  // cdp.ts has no Input.* helper, so clicks are real DOM clicks via
  // Runtime.evaluate + element.click(). The framework binds qsi-click as
  // element.onclick (libs rootUtils detectClickHandlers) and ROUTE()
  // .SHOW_PAGE() synchronously replaces the routed page's innerHTML, so
  // the first assertion after a click is evaluated immediately; waitFor()
  // only polls (50ms, 5s deadline) if that immediate check has not landed
  // yet. All helpers throw on missing targets / timeouts — no silent skips.
  const sleep = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

  const evaluate = async (
    session: any,
    expression: string,
    label: string
  ): Promise<any> => {
    const response = await session.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
    });
    if (response && response.result && response.result.exceptionDetails) {
      const details = response.result.exceptionDetails;
      const text =
        details.text ||
        (details.exception && details.exception.description) ||
        'unknown exception';
      throw new Error(`Runtime.evaluate failed (${label}): ${text}`);
    }
    return response && response.result && response.result.result
      ? response.result.result.value
      : null;
  };

  const waitFor = async (
    session: any,
    label: string,
    expression: string,
    timeoutMs = 5000
  ): Promise<void> => {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      // First attempt is immediate (no sleep): verifies synchronous clicks.
      if (await evaluate(session, expression, label)) return;
      if (Date.now() >= deadline) {
        throw new Error(`Timed out waiting for ${label}`);
      }
      await sleep(50);
    }
  };

  const waitForPage = async (
    session: any,
    tag: string,
    previousTag?: string
  ): Promise<void> => {
    const expression =
      `(() => !!document.querySelector(${JSON.stringify(tag)})` +
      (previousTag
        ? ` && !document.querySelector(${JSON.stringify(previousTag)})`
        : '') +
      `)()`;
    await waitFor(session, `page <${tag}>`, expression);
  };

  const clickByText = async (
    session: any,
    selector: string,
    text: string,
    label: string
  ): Promise<void> => {
    const expression = `(() => {
      const el = Array.from(document.querySelectorAll(${JSON.stringify(
        selector
      )})).find((node) => node.textContent && node.textContent.trim() === ${JSON.stringify(
        text
      )});
      if (!el) return false;
      el.click();
      return true;
    })()`;
    if ((await evaluate(session, expression, label)) !== true) {
      throw new Error(`Click target not found: ${label} (${selector} / "${text}")`);
    }
  };

  // qsi-click lives on the inner .category_tab div, not on the
  // app-category_tab host — click it by data-id (category id), not text.
  const clickCategoryTab = async (
    session: any,
    categoryId: string
  ): Promise<void> => {
    const expression = `(() => {
      const tab = document.querySelector('app-category_tab .category_tab[data-id=' + ${JSON.stringify(categoryId)} + ']');
      if (!tab) return false;
      tab.click();
      return true;
    })()`;
    if ((await evaluate(session, expression, 'category tab')) !== true) {
      throw new Error(`Category tab not found (data-id): "${categoryId}"`);
    }
  };

  const getCatalogState = async (session: any) => {
    const state = await evaluate(
      session,
      `(() => {
        const titleEl = document.querySelector('.catalog_title');
        if (!titleEl) return null;
        const texts = (selector) => Array.from(document.querySelectorAll(selector))
          .map((el) => el.textContent ? el.textContent.trim() : '');
        const allEl = document.querySelector('.catalog_all');
        return {
          title: titleEl.textContent.trim(),
          allProducts: allEl ? allEl.textContent.trim() : null,
          cardNames: texts('app-product_card .card_name'),
          cardIds: Array.from(document.querySelectorAll('app-product_card .card[data-id]'))
            .map((el) => el.getAttribute('data-id')),
          categoryTabs: Array.from(document.querySelectorAll('app-category_tab .category_tab[data-id]'))
            .map((tab) => {
              const nameEl = tab.querySelector('.category_name');
              return { id: tab.getAttribute('data-id'), name: nameEl ? nameEl.textContent.trim() : '' };
            }),
          cardButtons: texts('app-product_card .card_btn'),
          stockLabels: texts('app-product_card .card_stock'),
        };
      })()`,
      'catalog state'
    );
    if (!state) throw new Error('Catalog state unavailable: .catalog_title not found');
    return state;
  };

  const getLangState = async (session: any) => {
    const state = await evaluate(
      session,
      `(() => Array.from(document.querySelectorAll('app-lang_switcher .lang_btn'))
        .map((el) => ({ text: el.textContent.trim(), active: el.classList.contains('active') })))()`,
      'lang switcher state'
    );
    if (!Array.isArray(state) || state.length !== 3) {
      throw new Error('Lang switcher state unavailable: expected 3 .lang_btn elements');
    }
    return state as Array<{ text: string; active: boolean }>;
  };

  // Deterministically establish EN: smokePage uses a fresh Chrome profile,
  // so localStorage is empty and the initial locale follows
  // navigator.language (uk-UA -> UA on this host). Clicking EN (even when
  // already active) also persists 'EN' under zoostore-locale, so the
  // postcondition covers active state, document.lang and storage.
  const ensureEnglish = async (session: any): Promise<void> => {
    await waitFor(
      session,
      'lang switcher buttons',
      `(() => document.querySelectorAll('app-lang_switcher .lang_btn').length === 3)()`
    );
    await clickByText(session, 'app-lang_switcher .lang_btn', 'EN', 'lang EN (ensure EN)');
    await waitFor(
      session,
      'EN active',
      `(() => {
        const buttons = Array.from(document.querySelectorAll('app-lang_switcher .lang_btn'))
          .map((el) => ({ text: el.textContent.trim(), active: el.classList.contains('active') }));
        return buttons.length === 3
          && buttons.find((b) => b.text === 'EN').active === true
          && buttons.find((b) => b.text === 'UA').active === false
          && buttons.find((b) => b.text === 'RU').active === false
          && document.documentElement.lang === 'en'
          && localStorage.getItem('zoostore-locale') === 'EN';
      })()`
    );
  };

  // --- Search / cart / login input helpers (Step 24) -----------------------
  // qsi-keyup/qsi-keydown are bound as element.onkeyup/onkeydown
  // (libs rootUtils detectKeyUpHandlers/detectKeyDownHandlers) and the
  // handlers read event.target.value (catalog_page.readSearchValue), so a
  // synthetic KeyboardEvent dispatched on the input after setting .value
  // drives the real handler. qsi-inject_to stores the live DOM element
  // (rootUtils detectInjections: ahe_cmt[name] = element), so setting
  // .value the same way drives onLoginSubmit, which reads .value.
  const setInputValue = async (
    session: any,
    selector: string,
    value: string,
    label: string
  ): Promise<void> => {
    const expression = `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.value = ${JSON.stringify(value)};
      return true;
    })()`;
    if ((await evaluate(session, expression, label)) !== true) {
      throw new Error(`Input not found: ${label} (${selector})`);
    }
  };

  const dispatchKey = async (
    session: any,
    selector: string,
    type: 'keydown' | 'keyup',
    key: string,
    label: string
  ): Promise<void> => {
    const expression = `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.dispatchEvent(new KeyboardEvent(${JSON.stringify(type)}, {
        key: ${JSON.stringify(key)}, bubbles: true, cancelable: true,
      }));
      return true;
    })()`;
    if ((await evaluate(session, expression, label)) !== true) {
      throw new Error(`Keyboard target not found: ${label} (${selector})`);
    }
  };

  // Clicks the .card_btn ("Add to Cart") of the .card[data-id] for
  // productId. addToCart() stopPropagation()s, so this must not open the
  // detail page.
  const clickAddToCartFor = async (
    session: any,
    productId: string
  ): Promise<void> => {
    const expression = `(() => {
      const card = document.querySelector('app-product_card .card[data-id=' + ${JSON.stringify(productId)} + ']');
      const btn = card && card.querySelector('.card_btn');
      if (!btn) return false;
      btn.click();
      return true;
    })()`;
    if ((await evaluate(session, expression, 'add to cart')) !== true) {
      throw new Error(`Add-to-cart button not found for product (data-id): "${productId}"`);
    }
  };

  // Clicks the .card[data-id] itself (qsi-click="openProduct"), not the Add button.
  const clickCardFor = async (
    session: any,
    productId: string
  ): Promise<void> => {
    const expression = `(() => {
      const card = document.querySelector('app-product_card .card[data-id=' + ${JSON.stringify(productId)} + ']');
      if (!card) return false;
      card.click();
      return true;
    })()`;
    if ((await evaluate(session, expression, 'product card')) !== true) {
      throw new Error(`Product card not found (data-id): "${productId}"`);
    }
  };

  const getBadgeText = async (session: any): Promise<string> => {
    return evaluate(
      session,
      `(() => {
        const el = document.querySelector('app-cart_badge .cart_badge_count');
        return el ? el.textContent.trim() : '';
      })()`,
      'cart badge'
    );
  };

  const waitForBadge = async (session: any, expected: string): Promise<void> => {
    await waitFor(
      session,
      `cart badge "${expected}"`,
      `(() => {
        const el = document.querySelector('app-cart_badge .cart_badge_count');
        return !!el && el.textContent.trim() === ${JSON.stringify(expected)};
      })()`
    );
  };

  const clickBadge = async (session: any): Promise<void> => {
    const expression = `(() => {
      const el = document.querySelector('app-cart_badge .cart_badge');
      if (!el) return false;
      el.click();
      return true;
    })()`;
    if ((await evaluate(session, expression, 'cart badge')) !== true) {
      throw new Error('Cart badge not found');
    }
  };

  const getCartState = async (session: any) => {
    const state = await evaluate(
      session,
      `(() => {
        if (!document.querySelector('app-cart_page')) return null;
        const footer = document.querySelector('.cart_footer .cart_total_value');
        return {
          items: Array.from(document.querySelectorAll('app-cart_item')).map((item) => {
            const txt = (sel) => {
              const el = item.querySelector(sel);
              return (el && el.textContent) || '';
            };
            const cardEl = item.querySelector('.cart-card[data-id]');
            return {
              id: cardEl ? cardEl.getAttribute('data-id') : '',
              name: txt('.cart-card_name'),
              price: txt('.cart-card_price'),
              qty: txt('.cart-card_qty'),
              lineTotal: txt('.cart-card_total'),
            };
          }),
          footerTotal: footer ? footer.textContent.trim() : null,
        };
      })()`,
      'cart state'
    );
    if (!state) throw new Error('Cart state unavailable: app-cart_page not found');
    return state as {
      items: Array<{ id: string; name: string; price: string; qty: string; lineTotal: string }>;
      footerTotal: string | null;
    };
  };

  // Clicks the +/- quantity button of the cart item with productId (scoped
  // by .cart-card[data-id]). The decrease button uses U+2212 MINUS SIGN in
  // cart_item.html.
  const clickCartQty = async (
    session: any,
    productId: string,
    text: '+' | '−',
    label: string
  ): Promise<void> => {
    const expression = `(() => {
      const card = document.querySelector('app-cart_item .cart-card[data-id=' + ${JSON.stringify(productId)} + ']');
      const btn = card && Array.from(card.querySelectorAll('.cart-card_btn'))
        .find((node) => node.textContent && node.textContent.trim() === ${JSON.stringify(text)});
      if (!btn) return false;
      btn.click();
      return true;
    })()`;
    if ((await evaluate(session, expression, label)) !== true) {
      throw new Error(`Cart quantity button not found for product (data-id): "${productId}" — ${label} ("${text}")`);
    }
  };

  // --- Stock-cap / add-feedback helpers (Task 9, Step 6) -------------------
  // The confirmation is card-local (app-add_confirmation inside each
  // app-product_card); qsi-if removes .add_confirmation when hidden, so a
  // DOM query finds at most the one open confirmation.
  const getCardButtonState = async (session: any, productId: string) => {
    return evaluate(
      session,
      `(() => {
        const card = document.querySelector('app-product_card .card[data-id=' + ${JSON.stringify(productId)} + ']');
        const btn = card && card.querySelector('.card_btn');
        if (!btn) return null;
        return { text: btn.textContent.trim(), inCart: btn.classList.contains('card_btn_in_cart') };
      })()`,
      'card button state'
    );
  };

  const waitForCardInCart = async (
    session: any,
    productId: string,
    expectedText: string
  ): Promise<void> => {
    await waitFor(
      session,
      `card in-cart state (${productId})`,
      `(() => {
        const card = document.querySelector('app-product_card .card[data-id=' + ${JSON.stringify(productId)} + ']');
        const btn = card && card.querySelector('.card_btn');
        return !!btn && btn.classList.contains('card_btn_in_cart')
          && btn.textContent.trim() === ${JSON.stringify(expectedText)};
      })()`
    );
  };

  const getConfirmationState = async (session: any) => {
    const state = await evaluate(
      session,
      `(() => {
        const block = document.querySelector('app-add_confirmation .add_confirmation');
        if (!block) return null;
        const txt = (sel) => {
          const el = block.querySelector(sel);
          return el ? el.textContent.trim() : '';
        };
        const img = block.querySelector('.add_confirmation_img');
        return {
          id: block.getAttribute('data-id'),
          title: txt('.add_confirmation_title'),
          name: txt('.add_confirmation_name'),
          price: txt('.add_confirmation_price'),
          qty: txt('.add_confirmation_qty'),
          total: txt('.add_confirmation_total'),
          imgSrc: img ? img.src : '',
          continueText: txt('.add_confirmation_action_continue'),
          checkoutText: txt('.add_confirmation_action_checkout'),
        };
      })()`,
      'add confirmation state'
    );
    if (!state) throw new Error('Add confirmation unavailable: .add_confirmation not found');
    return state as {
      id: string | null;
      title: string;
      name: string;
      price: string;
      qty: string;
      total: string;
      imgSrc: string;
      continueText: string;
      checkoutText: string;
    };
  };

  const waitForConfirmation = async (
    session: any,
    product: typeof PRODUCTS[number],
    expectedQty: number
  ): Promise<void> => {
    await waitFor(
      session,
      `add confirmation (${product.id}, qty ${expectedQty})`,
      `(() => {
        const block = document.querySelector('app-add_confirmation .add_confirmation');
        if (!block || block.getAttribute('data-id') !== ${JSON.stringify(product.id)}) return false;
        const txt = (sel) => {
          const el = block.querySelector(sel);
          return el ? el.textContent.trim() : '';
        };
        const img = block.querySelector('.add_confirmation_img');
        return !!img && !!img.src
          && txt('.add_confirmation_title') === ${JSON.stringify(pickCatalogTxt(catalogTxt.addedToCart, 'EN'))}
          && txt('.add_confirmation_name') === ${JSON.stringify(pick(product.name, 'EN'))}
          && txt('.add_confirmation_price') === ${JSON.stringify(`${product.price}₽`)}
          && txt('.add_confirmation_qty') === ${JSON.stringify(String(expectedQty))}
          && txt('.add_confirmation_total') === ${JSON.stringify(`${product.price * expectedQty}₽`)}
          && txt('.add_confirmation_action_continue') === ${JSON.stringify(pickCatalogTxt(cartTxt.continueShopping, 'EN'))}
          && txt('.add_confirmation_action_checkout') === ${JSON.stringify(pickCatalogTxt(cartTxt.checkout, 'EN'))};
      })()`
    );
  };

  const closeConfirmationViaContinue = async (session: any): Promise<void> => {
    await clickByText(
      session,
      'app-add_confirmation .add_confirmation_action_continue',
      pickCatalogTxt(cartTxt.continueShopping, 'EN'),
      'add confirmation continue shopping'
    );
    await waitFor(
      session,
      'add confirmation closed (continue shopping)',
      `(() => !document.querySelector('app-add_confirmation .add_confirmation'))()`
    );
  };


  // Matches a card-name set order-insensitively (DOM order should follow
  // PRODUCTS, but the assertion is about which cards are shown).
  const expectCardNames = (actual: string[], expected: string[]) => {
    expect([...actual].sort()).to.deep.equal([...expected].sort());
  };

  const expectCardIds = (actual: string[], expected: string[]) => {
    expect([...actual].sort()).to.deep.equal([...expected].sort());
  };

  const expectCatalogTabs = (
    actual: Array<{ id: string; name: string }>,
    locale: 'EN' | 'UA' | 'RU' = 'EN'
  ) => {
    expect([...actual].sort((a, b) => a.id.localeCompare(b.id))).to.deep.equal(
      [...CATEGORIES]
        .sort((a, b) => a.id.localeCompare(b.id))
        .map((category) => ({ id: category.id, name: pick(category.name, locale) }))
    );
  };

  // --- Routing active UI (Steps 2-4) helpers ------------------------------
  // Header exclusivity scoped to .app_nav_item + cart badge only; breadcrumb
  // <li aria-current> asserted separately, so document-wide counts unused.
  const getHeaderState = async (session: any) => {
    const state = await evaluate(
      session,
      `(() => {
        const badge = document.querySelector('app-cart_badge .cart_badge');
        return {
          items: Array.from(document.querySelectorAll('.app_nav_item')).map((el) => ({
            command: el.getAttribute('data-route-command'),
            text: el.textContent.trim(),
            active: el.classList.contains('active'),
            ariaCurrent: el.getAttribute('aria-current'),
          })),
          cartBadgeFound: !!badge,
          cartAriaCurrent: badge ? badge.getAttribute('aria-current') : null,
        };
      })()`,
      'header active state'
    );
    if (!state || !Array.isArray(state.items) || state.items.length !== 3) {
      throw new Error('Header active state unavailable: expected 3 .app_nav_item elements');
    }
    return state as {
      items: Array<{ command: string | null; text: string; active: boolean; ariaCurrent: string | null }>;
      cartBadgeFound: boolean;
      cartAriaCurrent: string | null;
    };
  };

  // 'CATALOG'|'ACCOUNT'|'TIMERS': that item active + aria-current only.
  // 'CART': no nav active, aria-current on cart badge only. null (PRODUCT):
  // no nav active and no aria-current anywhere in the header.
  const headerPredicate = (expected: string | null) => `(() => {
    const items = Array.from(document.querySelectorAll('.app_nav_item'));
    if (items.length !== 3) return false;
    const active = items.filter((el) => el.classList.contains('active'));
    const current = items.filter((el) => el.getAttribute('aria-current') === 'page');
    const badge = document.querySelector('app-cart_badge .cart_badge');
    const badgeCurrent = !!badge && badge.getAttribute('aria-current') === 'page';
    const expected = ${JSON.stringify(expected)};
    if (expected === null) return active.length === 0 && current.length === 0 && !badgeCurrent;
    if (expected === 'CART') return active.length === 0 && current.length === 0 && badgeCurrent;
    return active.length === 1 && current.length === 1 && active[0] === current[0]
      && active[0].getAttribute('data-route-command') === expected && !badgeCurrent;
  })()`;

  const assertHeaderActive = async (session: any, expected: string | null, label: string): Promise<void> => {
    await waitFor(session, `header active state (${label})`, headerPredicate(expected));
    const state = await getHeaderState(session);
    const navExpected = expected !== null && expected !== 'CART' ? [expected] : [];
    expect(state.items.filter((item) => item.active).map((item) => item.command)).to.deep.equal(navExpected);
    expect(state.items.filter((item) => item.ariaCurrent === 'page').map((item) => item.command)).to.deep.equal(navExpected);
    expect(state.cartBadgeFound).to.equal(true);
    expect(state.cartAriaCurrent).to.equal(expected === 'CART' ? 'page' : null);
  };

  const getBreadcrumbState = async (session: any) => {
    return evaluate(
      session,
      `(() => {
        const nav = document.querySelector('nav.breadcrumb[aria-label="breadcrumb"]');
        if (!nav) return null;
        return {
          items: Array.from(nav.querySelectorAll('li')).map((el) => el.textContent.trim()),
          currents: Array.from(nav.querySelectorAll('[aria-current="page"]'))
            .map((el) => el.textContent.trim()),
        };
      })()`,
      'breadcrumb state'
    );
  };

  const assertBreadcrumb = async (session: any, expectedCurrent: string, label: string): Promise<void> => {
    await waitFor(
      session,
      `breadcrumb (${label})`,
      `(() => {
        const nav = document.querySelector('nav.breadcrumb[aria-label="breadcrumb"]');
        return !!nav && nav.querySelectorAll('[aria-current="page"]').length === 1;
      })()`
    );
    const state = await getBreadcrumbState(session);
    if (!state) throw new Error(`Breadcrumb unavailable (${label})`);
    expect(state.items.length).to.be.greaterThan(0);
    expect(state.currents).to.deep.equal([expectedCurrent]);
  };

  const assertNoBreadcrumb = async (session: any, label: string): Promise<void> => {
    expect(
      await evaluate(session, `(() => !document.querySelector('nav.breadcrumb[aria-label="breadcrumb"]'))()`, `no breadcrumb (${label})`)
    ).to.equal(true);
  };

  const getH1Texts = async (session: any): Promise<string[]> => {
    return evaluate(
      session,
      `(() => Array.from(document.querySelectorAll('h1')).map((el) => el.textContent.trim()))()`,
      'h1 texts'
    );
  };

  const assertSingleH1 = async (session: any, expected: string, label: string): Promise<void> => {
    await waitFor(
      session,
      `single h1 (${label})`,
      `(() => Array.from(document.querySelectorAll('h1')).some((el) => el.textContent.trim() === ${JSON.stringify(expected)}))()`
    );
    expect(await getH1Texts(session)).to.deep.equal([expected]);
  };

  // Logged-in account nests the sub-page h1 inside account_page's h1
  // (known duplicate-h1 limitation, Step 4 log) — assert presence only.
  const assertH1Includes = async (session: any, expected: string, label: string): Promise<void> => {
    await waitFor(
      session,
      `h1 "${expected}" (${label})`,
      `(() => Array.from(document.querySelectorAll('h1')).some((el) => el.textContent.trim() === ${JSON.stringify(expected)}))()`
    );
    expect(await getH1Texts(session)).to.include(expected);
  };

  // Tab exclusivity scoped to .account-nav buttons, plus breadcrumb current.
  const assertAccountTab = async (session: any, page: 'Profile' | 'Orders' | 'Settings', label: string): Promise<void> => {
    await waitFor(
      session,
      `account tab ${page} (${label})`,
      `(() => {
        const buttons = Array.from(document.querySelectorAll('app-account_page .account-nav button'));
        if (buttons.length !== 3) return false;
        const active = buttons.filter((el) => el.classList.contains('active'));
        const current = buttons.filter((el) => el.getAttribute('aria-current') === 'page');
        return active.length === 1 && current.length === 1 && active[0] === current[0]
          && active[0].getAttribute('data-subroute-page') === ${JSON.stringify(page)};
      })()`
    );
    const state = await evaluate(
      session,
      `(() => Array.from(document.querySelectorAll('app-account_page .account-nav button')).map((el) => ({
        page: el.getAttribute('data-subroute-page'),
        text: el.textContent.trim(),
        active: el.classList.contains('active'),
        ariaCurrent: el.getAttribute('aria-current'),
      })))()`,
      `account tabs (${label})`
    );
    expect(state.filter((item: any) => item.active).map((item: any) => item.page)).to.deep.equal([page]);
    expect(state.filter((item: any) => item.ariaCurrent === 'page').map((item: any) => item.page)).to.deep.equal([page]);
    await assertBreadcrumb(session, page, label);
  };

  const loginAsDemoUser = async (session: any): Promise<void> => {
    const user = USERS.find((candidate) => candidate.id === 'user1') ?? USERS[1];
    await waitForPage(session, 'app-account_page');
    await setInputValue(session, '#login_username', user.username, 'login username (active UI)');
    await setInputValue(session, '#login_password', user.password, 'login password (active UI)');
    await clickByText(session, 'app-account_page .btn_primary', 'Log In', 'login submit (active UI)');
    await waitFor(
      session,
      'logged-in account panel (active UI)',
      `(() => {
        const panel = document.querySelector('.account_user_panel');
        return !!panel && panel.textContent.includes(${JSON.stringify(user.username)});
      })()`
    );
  };

  it('page renders app-zoostore-test-project with content', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_test_project.png');
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-zoostore-test-project',
    });
    expect(rendered).to.equal(true);
  });

  it('has zero console errors', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_test_project.png');
    const { consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-zoostore-test-project',
    });
    expect(consoleErrors).to.deep.equal([]);
  });

  it('captures screenshot of catalog page', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_catalog.png');
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-catalog_page',
    });
    expect(rendered).to.equal(true);
  });

  it('captures screenshot of cart page', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_cart.png');
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-cart_page',
      navigateTo: navigateToRoute('CART', 'app-cart_page'),
    });
    expect(rendered).to.equal(true);
  });

  it('captures screenshot of account page', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_account.png');
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-account_page',
      navigateTo: navigateToRoute('ACCOUNT', 'app-account_page'),
    });
    expect(rendered).to.equal(true);
  });

  it('captures screenshot of timers page', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_timers.png');
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-timers_demo',
      navigateTo: navigateToRoute('TIMERS', 'app-timers_demo'),
    });
    expect(rendered).to.equal(true);
  });

  // Verified against the rendered DOM via CDP (fresh build): qsi-click is
  // stripped and bound as element.onclick, and the animation section is the
  // only .timer_section containing .frame_display, so the :has selector
  // uniquely identifies its start button (probe: initial "Кадри: 0" ->
  // 30 after 1.3s -> 30 after another 1.1s, i.e. a 1s window, not cumulative).
  it('timers animation shows 1-second window FPS and resets cleanly on re-entry', async () => {
    const screenshotPath = path.join(screenshotDir, 'zoostore_timers_fps_window.png');
    const reentryScreenshotPath = path.join(
      screenshotDir,
      'zoostore_timers_fps_window_reentry.png'
    );
    const startSelector =
      'app-timers_demo .timer_section:has(.frame_display) .timer_controls .btn_primary';
    const displaySelector = 'app-timers_demo .frame_display';

    const readFps = async (session: any): Promise<number> => {
      const text = await evaluate(
        session,
        `(() => { const el = document.querySelector(${JSON.stringify(displaySelector)}); return el ? el.textContent.trim() : ''; })()`,
        'fps display text'
      );
      const match = typeof text === 'string' ? /(\d+)\s*$/.exec(text) : null;
      if (!match) throw new Error(`FPS display not a trailing number: ${JSON.stringify(text)}`);
      return parseInt(match[1], 10);
    };

    const clickStartAnimation = async (session: any): Promise<void> => {
      const clicked = await evaluate(
        session,
        `(() => { const el = document.querySelector(${JSON.stringify(startSelector)}); if (!el || typeof el.onclick !== 'function') return false; el.click(); return true; })()`,
        'start animation button'
      );
      if (clicked !== true) {
        throw new Error(`Start-animation button not found / unbound: ${startSelector}`);
      }
    };

    const captureScreenshot = async (session: any, targetPath: string): Promise<void> => {
      const shot = await session.send('Page.captureScreenshot', { format: 'png' });
      if (!shot || !shot.result || typeof shot.result.data !== 'string') {
        throw new Error('Page.captureScreenshot failed: ' + JSON.stringify(shot));
      }
      fs.writeFileSync(targetPath, Buffer.from(shot.result.data, 'base64'));
    };

    const { rendered, consoleErrors } = await smokePage({
      url,
      // Final smokePage capture is the re-entry state; the live-window
      // capture below is written mid-scenario and must not be overwritten.
      screenshotPath: reentryScreenshotPath,
      renderedSelector: 'app-timers_demo',
      navigateTo: async (session) => {
        await navigateToRoute('TIMERS', 'app-timers_demo')(session);
        expect(await readFps(session)).to.equal(0);

        await clickStartAnimation(session);
        await sleep(1300);
        const first = await readFps(session);
        expect(first).to.be.greaterThan(0).and.at.most(32);

        await sleep(1100);
        const second = await readFps(session);
        // Second 1s window must stay at the 30fps cap, not double (~60)
        // as a cumulative frameCount would.
        expect(second).to.be.greaterThan(0).and.at.most(32);

        // Bring the (below-the-fold) FPS line into the 756x469 viewport so
        // the capture actually shows the window rate, not just the header.
        expect(
          await evaluate(
            session,
            `(() => { const el = document.querySelector(${JSON.stringify(displaySelector)}); if (!el) return false; el.scrollIntoView({ block: 'center' }); return true; })()`,
            'scroll fps display into view'
          )
        ).to.equal(true);
        await sleep(150);
        await captureScreenshot(session, screenshotPath);

        await navigateToRoute('CATALOG', 'app-catalog_page')(session);
        await waitForPage(session, 'app-catalog_page', 'app-timers_demo');
        await navigateToRoute('TIMERS', 'app-timers_demo')(session);
        await waitForPage(session, 'app-timers_demo', 'app-catalog_page');

        const counts = await evaluate(
          session,
          `(() => ({ displays: document.querySelectorAll(${JSON.stringify(displaySelector)}).length, timers: document.querySelectorAll('app-timers_demo').length }))()`,
          'fps display counts after re-entry'
        );
        expect(counts).to.deep.equal({ displays: 1, timers: 1 });
        // No stale rate survives destroy/re-create.
        expect(await readFps(session)).to.equal(0);

        await clickStartAnimation(session);
        await sleep(1300);
        expect(await readFps(session)).to.be.greaterThan(0).and.at.most(32);
        const countsAfterRestart = await evaluate(
          session,
          `(() => ({ displays: document.querySelectorAll(${JSON.stringify(displaySelector)}).length, timers: document.querySelectorAll('app-timers_demo').length }))()`,
          'fps display counts after restart'
        );
        expect(countsAfterRestart).to.deep.equal({ displays: 1, timers: 1 });
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
    expect(fs.existsSync(screenshotPath)).to.equal(true);
    expect(fs.statSync(screenshotPath).size).to.be.greaterThan(0);
  });

  // --- Interactive DOM-click tests -----------------------------------------
  // QSI_ROUTE is used only for the initial page load (smokePage loads the
  // default catalog route); every navigation below is a real .click() on a
  // header nav item, and every step asserts the actual page tag in the
  // DOM — not just smokePage's final rendered===true.

  it('header nav clicks reach Account and Timers and back to Catalog', async () => {
    const screenshotPath = path.join(
      screenshotDir,
      'zoostore_click_header_nav.png'
    );
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        await clickByText(session, '.app_nav_item', 'Account', 'header Account');
        await waitForPage(session, 'app-account_page', 'app-catalog_page');
        await clickByText(session, '.app_nav_item', 'Timers', 'header Timers');
        await waitForPage(session, 'app-timers_demo', 'app-account_page');
        await clickByText(session, '.app_nav_item', 'Catalog', 'header Catalog');
        await waitForPage(session, 'app-catalog_page', 'app-timers_demo');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('category tab click shows only that category and toggling off restores all', async () => {
    // Expected counts/names are computed here from mockData — never
    // hardcoded, so the test survives catalog edits. Pick the first
    // category that is a proper non-empty subset of PRODUCTS.
    const category = CATEGORIES.find((candidate) => {
      const count = PRODUCTS.filter(
        (product) => product.category === candidate.id
      ).length;
      return count > 0 && count < PRODUCTS.length;
    });
    if (!category) {
      throw new Error('mockData has no non-empty proper-subset category to test');
    }
    const expectedFilteredNames = PRODUCTS.filter(
      (product) => product.category === category.id
    ).map((product) => pick(product.name, 'EN'));
    const expectedAllNames = PRODUCTS.map((product) => pick(product.name, 'EN'));
    const cardsPredicate = (expectedNames: string[]) =>
      `(() => {
        const names = Array.from(document.querySelectorAll('app-product_card .card_name'))
          .map((el) => el.textContent.trim());
        const expected = ${JSON.stringify(expectedNames)};
        return names.length === expected.length && names.every((n) => expected.includes(n));
      })()`;

    const screenshotPath = path.join(
      screenshotDir,
      'zoostore_click_category_filter.png'
    );
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        // Baseline: unfiltered catalog shows every product.
        await waitFor(session, 'unfiltered catalog cards', cardsPredicate(expectedAllNames));
        let state = await getCatalogState(session);
        expect(state.cardNames.length).to.equal(expectedAllNames.length);
        expectCardNames(state.cardNames, expectedAllNames);
        expectCardIds(state.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(state.categoryTabs);

        await clickCategoryTab(session, category.id);
        await waitFor(session, `filtered catalog cards (${category.id})`, cardsPredicate(expectedFilteredNames));
        state = await getCatalogState(session);
        expect(state.cardNames.length).to.equal(expectedFilteredNames.length);
        expectCardNames(state.cardNames, expectedFilteredNames);
        expectCardIds(
          state.cardIds,
          PRODUCTS.filter((product) => product.category === category.id).map((product) => product.id)
        );
        expectCatalogTabs(state.categoryTabs);

        // Selecting the same category again toggles the filter off.
        await clickCategoryTab(session, category.id);
        await waitFor(session, 'restored catalog cards', cardsPredicate(expectedAllNames));
        state = await getCatalogState(session);
        expect(state.cardNames.length).to.equal(expectedAllNames.length);
        expectCardNames(state.cardNames, expectedAllNames);
        expectCardIds(state.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(state.categoryTabs);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('language switcher clicks change catalog text and active state (EN/UA/RU)', async () => {
    // Expected strings come from env/Languages/catalog.ts
    // (allProducts / addToCart / inStock). The initial locale is
    // navigator-derived, so EN is established explicitly first.
    const enState = (session: any) =>
      waitFor(
        session,
        'EN catalog + switcher state',
        `(() => {
          const title = document.querySelector('.catalog_title');
          const all = document.querySelector('.catalog_all');
          const btn = document.querySelector('app-product_card .card_btn');
          const stock = document.querySelector('app-product_card .card_stock');
          const buttons = Array.from(document.querySelectorAll('app-lang_switcher .lang_btn'))
            .map((el) => ({ text: el.textContent.trim(), active: el.classList.contains('active') }));
          return !!title && title.textContent.trim() === 'All Products'
            && !!all && all.textContent.trim() === 'All Products'
            && !!btn && btn.textContent.trim() === 'Add to Cart'
            && !!stock && stock.textContent.trim().startsWith('In Stock: ')
            && buttons.length === 3
            && buttons.find((b) => b.text === 'EN').active === true
            && buttons.find((b) => b.text === 'UA').active === false
            && buttons.find((b) => b.text === 'RU').active === false
            && document.documentElement.lang === 'en'
            && localStorage.getItem('zoostore-locale') === 'EN';
        })()`
      );
    const uaState = (session: any) =>
      waitFor(
        session,
        'UA catalog + switcher state',
        `(() => {
          const title = document.querySelector('.catalog_title');
          const all = document.querySelector('.catalog_all');
          const btn = document.querySelector('app-product_card .card_btn');
          const stock = document.querySelector('app-product_card .card_stock');
          const buttons = Array.from(document.querySelectorAll('app-lang_switcher .lang_btn'))
            .map((el) => ({ text: el.textContent.trim(), active: el.classList.contains('active') }));
          return !!title && title.textContent.trim() === 'Усі товари'
            && !!all && all.textContent.trim() === 'Усі товари'
            && !!btn && btn.textContent.trim() === 'До кошика'
            && !!stock && stock.textContent.trim().startsWith('В наявності: ')
            && buttons.length === 3
            && buttons.find((b) => b.text === 'EN').active === false
            && buttons.find((b) => b.text === 'UA').active === true
            && buttons.find((b) => b.text === 'RU').active === false
            && document.documentElement.lang === 'uk'
            && localStorage.getItem('zoostore-locale') === 'UA';
        })()`
      );
    const ruState = (session: any) =>
      waitFor(
        session,
        'RU catalog + switcher state',
        `(() => {
          const title = document.querySelector('.catalog_title');
          const all = document.querySelector('.catalog_all');
          const btn = document.querySelector('app-product_card .card_btn');
          const stock = document.querySelector('app-product_card .card_stock');
          const buttons = Array.from(document.querySelectorAll('app-lang_switcher .lang_btn'))
            .map((el) => ({ text: el.textContent.trim(), active: el.classList.contains('active') }));
          return !!title && title.textContent.trim() === 'Все товары'
            && !!all && all.textContent.trim() === 'Все товары'
            && !!btn && btn.textContent.trim() === 'В корзину'
            && !!stock && stock.textContent.trim().startsWith('В наличии: ')
            && buttons.length === 3
            && buttons.find((b) => b.text === 'EN').active === false
            && buttons.find((b) => b.text === 'UA').active === false
            && buttons.find((b) => b.text === 'RU').active === true
            && document.documentElement.lang === 'ru'
            && localStorage.getItem('zoostore-locale') === 'RU';
        })()`
      );

    const screenshotPath = path.join(
      screenshotDir,
      'zoostore_click_language.png'
    );
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await enState(session);
        let catalog = await getCatalogState(session);
        let lang = await getLangState(session);
        expectCardIds(catalog.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(catalog.categoryTabs);
        expect(catalog.title).to.equal('All Products');
        expect(catalog.allProducts).to.equal('All Products');
        expect(catalog.cardButtons[0]).to.equal('Add to Cart');
        expect(lang.find((b) => b.text === 'EN')!.active).to.equal(true);
        expect(lang.find((b) => b.text === 'UA')!.active).to.equal(false);

        await clickByText(session, 'app-lang_switcher .lang_btn', 'UA', 'lang UA');
        await uaState(session);
        catalog = await getCatalogState(session);
        lang = await getLangState(session);
        expect(catalog.title).to.equal('Усі товари');
        expect(catalog.allProducts).to.equal('Усі товари');
        expect(catalog.cardButtons[0]).to.equal('До кошика');
        expect(catalog.stockLabels[0]).to.match(/^В наявності: /);
        expectCardNames(catalog.cardNames, PRODUCTS.map((product) => pick(product.name, 'UA')));
        expectCardIds(catalog.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(catalog.categoryTabs, 'UA');
        expect(lang.find((b) => b.text === 'EN')!.active).to.equal(false);
        expect(lang.find((b) => b.text === 'UA')!.active).to.equal(true);
        expect(lang.find((b) => b.text === 'RU')!.active).to.equal(false);

        await clickByText(session, 'app-lang_switcher .lang_btn', 'RU', 'lang RU');
        await ruState(session);
        catalog = await getCatalogState(session);
        lang = await getLangState(session);
        expect(catalog.title).to.equal('Все товары');
        expect(catalog.allProducts).to.equal('Все товары');
        expect(catalog.cardButtons[0]).to.equal('В корзину');
        expect(catalog.stockLabels[0]).to.match(/^В наличии: /);
        expectCardNames(catalog.cardNames, PRODUCTS.map((product) => pick(product.name, 'RU')));
        expectCardIds(catalog.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(catalog.categoryTabs, 'RU');
        expect(lang.find((b) => b.text === 'EN')!.active).to.equal(false);
        expect(lang.find((b) => b.text === 'UA')!.active).to.equal(false);
        expect(lang.find((b) => b.text === 'RU')!.active).to.equal(true);
        expect(
          await evaluate(session, `(() => document.documentElement.lang)()`, 'document lang (RU)')
        ).to.equal('ru');
        expect(
          await evaluate(
            session,
            `(() => localStorage.getItem('zoostore-locale'))()`,
            'stored locale (RU)'
          )
        ).to.equal('RU');

        await clickByText(session, 'app-lang_switcher .lang_btn', 'EN', 'lang EN');
        await enState(session);
        catalog = await getCatalogState(session);
        lang = await getLangState(session);
        expect(catalog.title).to.equal('All Products');
        expect(catalog.cardButtons[0]).to.equal('Add to Cart');
        expectCardNames(catalog.cardNames, PRODUCTS.map((product) => pick(product.name, 'EN')));
        expectCardIds(catalog.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(catalog.categoryTabs, 'EN');
        expect(lang.find((b) => b.text === 'EN')!.active).to.equal(true);
        expect(lang.find((b) => b.text === 'UA')!.active).to.equal(false);
        expect(lang.find((b) => b.text === 'RU')!.active).to.equal(false);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (a) Header search (Step 13b): the search input lives in app-header_search
  // on every route. Typing opens the dropdown (qsi-if="isDropdownOpen") with
  // app-header_search_result rows; the catalog grid no longer reacts to
  // search (category filter only), so the card count must stay unchanged.
  // An empty query closes the dropdown (element removed from the DOM).
  it('header search opens dropdown with result rows and empty query hides it', async () => {
    // searchProducts matches name OR description across every locale
    // (matchesQuery checks Object.values(text)), case-insensitive, capped
    // at 7 rows. Pick a token that yields a non-empty proper subset so the
    // dropdown must show result rows (not the no-results div).
    const anyLocaleMatchesQuery = (product: typeof PRODUCTS[number], query: string) =>
      (['EN', 'UA', 'RU'] as const).some(
        (locale) =>
          pick(product.name, locale).toLowerCase().includes(query) ||
          pick(product.description, locale).toLowerCase().includes(query)
      );
    const expectedFor = (query: string) =>
      PRODUCTS.filter((product) => anyLocaleMatchesQuery(product, query))
        .slice(0, 7)
        .map((product) => product.id);
    const findQuery = (seed: typeof PRODUCTS[number]): string => {
      for (const token of pick(seed.name, 'EN').split(/\s+/)) {
        const query = token.toLowerCase();
        if (query.length < 4) continue;
        const expected = expectedFor(query);
        if (expected.length >= 1 && expected.length < PRODUCTS.length) {
          return query;
        }
      }
      throw new Error(`No proper-subset search token for product: ${pick(seed.name, 'EN')}`);
    };
    const query = findQuery(PRODUCTS[0]);
    const expectedNames = PRODUCTS.filter((product) => anyLocaleMatchesQuery(product, query))
      .slice(0, 7)
      .map((product) => pick(product.name, 'EN'));
    const expectedAllNames = PRODUCTS.map((product) => pick(product.name, 'EN'));
    const cardsPredicate = (expectedNames: string[]) =>
      `(() => {
        const names = Array.from(document.querySelectorAll('app-product_card .card_name'))
          .map((el) => el.textContent.trim());
        const expected = ${JSON.stringify(expectedNames)};
        return names.length === expected.length && names.every((n) => expected.includes(n));
      })()`;

    const dropdownPredicate = (expectedRowNames: string[]) =>
      `(() => {
        const dropdown = document.querySelector('app-header_search .header_search_dropdown');
        if (!dropdown) return false;
        if (dropdown.querySelector('.header_search_no_results')) return false;
        const rows = Array.from(dropdown.querySelectorAll('app-header_search_result'));
        const names = rows.map((row) => {
          const nameEl = row.querySelector('.search_result_name');
          return nameEl ? nameEl.textContent.trim() : '';
        });
        const expected = ${JSON.stringify(expectedRowNames)};
        return rows.length === expected.length && names.every((n) => expected.includes(n));
      })()`;

    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_search.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        const inputSelector = 'app-header_search input[type="text"]';
        await ensureEnglish(session);
        await waitFor(session, 'unfiltered catalog cards', cardsPredicate(expectedAllNames));
        const initialState = await getCatalogState(session);
        expectCardIds(initialState.cardIds, PRODUCTS.map((product) => product.id));
        expectCatalogTabs(initialState.categoryTabs);

        // Debounced keyup: handler reads event.target.value and recalculates
        // after 200ms, so waitFor (5s) covers the debounce. The dropdown
        // opens with result rows; the catalog grid must NOT react.
        await setInputValue(session, inputSelector, query, 'header search input (keyup)');
        await dispatchKey(session, inputSelector, 'keyup', 'a', 'header search keyup');
        await waitFor(
          session,
          `header search dropdown (${query})`,
          dropdownPredicate(expectedNames)
        );
        const afterSearchState = await getCatalogState(session);
        expectCardIds(afterSearchState.cardIds, PRODUCTS.map((product) => product.id));
        expectCardNames(afterSearchState.cardNames, expectedAllNames);

        // Empty query: isDropdownOpen goes false and qsi-if removes the
        // dropdown from the DOM; the grid stays untouched.
        await setInputValue(session, inputSelector, '', 'header search input (empty)');
        await dispatchKey(session, inputSelector, 'keyup', 'a', 'header search keyup (empty)');
        await waitFor(
          session,
          'header search dropdown hidden (empty query)',
          `(() => !document.querySelector('app-header_search .header_search_dropdown'))()`
        );
        const afterClearState = await getCatalogState(session);
        expectCardIds(afterClearState.cardIds, PRODUCTS.map((product) => product.id));
        expectCardNames(afterClearState.cardNames, expectedAllNames);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // --- Header search dropdown helpers (Step 13c) ---------------------------
  // Shared query/expectation logic mirroring the Step 13b test: searchProducts
  // matches name OR description across every locale (matchesQuery checks
  // Object.values(text)), case-insensitive, capped at 7 rows.
  const anyLocaleMatchesQuery = (product: typeof PRODUCTS[number], query: string) =>
    (['EN', 'UA', 'RU'] as const).some(
      (locale) =>
        pick(product.name, locale).toLowerCase().includes(query) ||
        pick(product.description, locale).toLowerCase().includes(query)
    );
  const expectedSearchNames = (query: string): string[] =>
    PRODUCTS.filter((product) => anyLocaleMatchesQuery(product, query))
      .slice(0, 7)
      .map((product) => pick(product.name, 'EN'));
  const findSearchQuery = (seed: typeof PRODUCTS[number]): string => {
    for (const token of pick(seed.name, 'EN').split(/\s+/)) {
      const query = token.toLowerCase();
      if (query.length < 4) continue;
      const count = PRODUCTS.filter((product) => anyLocaleMatchesQuery(product, query)).length;
      if (count >= 1 && count < PRODUCTS.length) {
        return query;
      }
    }
    throw new Error(`No proper-subset search token for product: ${pick(seed.name, 'EN')}`);
  };
  const dropdownRowsPredicate = (expectedRowNames: string[]) =>
    `(() => {
      const dropdown = document.querySelector('app-header_search .header_search_dropdown');
      if (!dropdown) return false;
      if (dropdown.querySelector('.header_search_no_results')) return false;
      const rows = Array.from(dropdown.querySelectorAll('app-header_search_result'));
      const names = rows.map((row) => {
        const nameEl = row.querySelector('.search_result_name');
        return nameEl ? nameEl.textContent.trim() : '';
      });
      const expected = ${JSON.stringify(expectedRowNames)};
      return rows.length === expected.length && names.every((n) => expected.includes(n));
    })()`;
  const dropdownHiddenPredicate = `(() => !document.querySelector('app-header_search .header_search_dropdown'))()`;

  // Type the query into the header search input and wait for the dropdown
  // with the expected result rows. Reused by every Step 13c test.
  const openSearchDropdown = async (session: any, query: string): Promise<void> => {
    const inputSelector = 'app-header_search input[type="text"]';
    await setInputValue(session, inputSelector, query, `header search input (${query})`);
    await dispatchKey(session, inputSelector, 'keyup', 'a', `header search keyup (${query})`);
    await waitFor(
      session,
      `header search dropdown (${query})`,
      dropdownRowsPredicate(expectedSearchNames(query))
    );
  };

  // (c1) The header (and app-header_search) exists on every route, so the
  // dropdown must open with result rows on a non-catalog route too.
  it('header search dropdown opens on a non-catalog route (Timers)', async () => {
    const query = findSearchQuery(PRODUCTS[0]);
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_dropdown_timers.png'),
      renderedSelector: 'app-timers_demo',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('TIMERS', 'app-timers_demo')(session);
        await openSearchDropdown(session, query);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c2) Clicking a result row navigates to the product detail page and the
  // dropdown closes (the row sends its product id to the parent first, so
  // any string message closes the dropdown).
  it('header search result click opens product detail and closes the dropdown', async () => {
    const query = findSearchQuery(PRODUCTS[0]);
    const expectedNames = expectedSearchNames(query);
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_result_click.png'),
      renderedSelector: 'app-product_detail',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await openSearchDropdown(session, query);

        // qsi-click="openProduct" lives on the inner .search_result div.
        const clicked = await evaluate(
          session,
          `(() => {
            const row = document.querySelector('app-header_search .header_search_dropdown app-header_search_result .search_result');
            if (!row) return false;
            row.click();
            return true;
          })()`,
          'search result row'
        );
        expect(clicked).to.equal(true);

        await waitForPage(session, 'app-product_detail', 'app-catalog_page');
        await waitFor(
          session,
          'header search dropdown closed after result click',
          dropdownHiddenPredicate
        );
        // The opened detail must be the first row's product.
        await waitFor(
          session,
          'product detail matches first result row',
          `(() => {
            const name = document.querySelector('.product_detail_name');
            return !!name && name.textContent.trim() === ${JSON.stringify(expectedNames[0])};
          })()`
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c3) Escape on the search input closes the dropdown (qsi-keydown ->
  // onSearchKeydown -> close()), removing it from the DOM via qsi-if.
  it('header search Escape keydown closes the dropdown', async () => {
    const query = findSearchQuery(PRODUCTS[0]);
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_escape.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await openSearchDropdown(session, query);
        await dispatchKey(
          session,
          'app-header_search input[type="text"]',
          'keydown',
          'Escape',
          'header search Escape'
        );
        await waitFor(
          session,
          'header search dropdown closed (Escape)',
          dropdownHiddenPredicate
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c4) Mouseleave on the .header_search wrapper closes the dropdown
  // (qsi-mouseleave -> onSearchMouseLeave -> close()).
  it('header search mouseleave closes the dropdown', async () => {
    const query = findSearchQuery(PRODUCTS[0]);
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_mouseleave.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await openSearchDropdown(session, query);
        // qsi-mouseleave binds element.onmouseleave on the .header_search
        // div; dispatch a mouseleave MouseEvent directly on it.
        const dispatched = await evaluate(
          session,
          `(() => {
            const wrapper = document.querySelector('app-header_search .header_search');
            if (!wrapper) return false;
            wrapper.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false, cancelable: true }));
            return true;
          })()`,
          'header search mouseleave'
        );
        expect(dispatched).to.equal(true);
        await waitFor(
          session,
          'header search dropdown closed (mouseleave)',
          dropdownHiddenPredicate
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c5) No-results state: a non-empty query with zero matches across every
  // locale keeps the dropdown open and shows .header_search_no_results with
  // the localized catalogTxt.noResults text instead of result rows.
  it('header search shows the no-results state for a zero-match query', async () => {
    // The query is verified against mockData (zero matches in every locale)
    // and the expected text is resolved from catalogTxt — never hardcoded.
    const findZeroMatchQuery = (): string => {
      for (const candidate of ['zzzq', 'qqxz', 'xyzzy', 'qqqzz']) {
        if (
          PRODUCTS.filter((product) => anyLocaleMatchesQuery(product, candidate))
            .length === 0
        ) {
          return candidate;
        }
      }
      throw new Error('mockData has no zero-match search token');
    };
    const query = findZeroMatchQuery();
    const expectedNoResultsText = pickCatalogTxt(catalogTxt.noResults, 'EN');
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_no_results.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        const inputSelector = 'app-header_search input[type="text"]';
        await ensureEnglish(session);
        await setInputValue(session, inputSelector, query, `header search input (${query})`);
        await dispatchKey(session, inputSelector, 'keyup', 'a', `header search keyup (${query})`);
        await waitFor(
          session,
          `header search no-results state (${query})`,
          `(() => {
            const dropdown = document.querySelector('app-header_search .header_search_dropdown');
            if (!dropdown) return false;
            const noResults = dropdown.querySelector('.header_search_no_results');
            if (!noResults) return false;
            if (dropdown.querySelector('app-header_search_result')) return false;
            return noResults.textContent.trim() === ${JSON.stringify(expectedNoResultsText)};
          })()`
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c6) Locale switch refreshes the search placeholder and recalculates the
  // dropdown: the same query keeps matching (matching is locale-independent),
  // but the placeholder and the row names switch to the new locale while the
  // dropdown stays open.
  it('header search locale switch refreshes placeholder and recalculates results', async () => {
    const query = findSearchQuery(PRODUCTS[0]);
    const expectedEnNames = expectedSearchNames(query);
    const expectedUaNames = PRODUCTS.filter((product) => anyLocaleMatchesQuery(product, query))
      .slice(0, 7)
      .map((product) => pick(product.name, 'UA'));
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_locale_switch.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        const inputSelector = 'app-header_search input[type="text"]';
        await ensureEnglish(session);
        await openSearchDropdown(session, query);
        // EN baseline: placeholder resolved from catalogTxt and row names
        // resolved from mockData (order-insensitive, matching the suite
        // convention for dropdown row assertions).
        await waitFor(
          session,
          'header search EN placeholder',
          `(() => {
            const input = document.querySelector(${JSON.stringify(inputSelector)});
            return !!input && input.placeholder === ${JSON.stringify(
              pickCatalogTxt(catalogTxt.searchPlaceholder, 'EN')
            )};
          })()`
        );
        expect(
          await evaluate(
            session,
            `(() => Array.from(document.querySelectorAll('app-header_search .header_search_dropdown app-header_search_result .search_result_name')).map((el) => el.textContent.trim()))()`,
            'search result names (EN)'
          )
        ).to.deep.equal(expectedEnNames);

        await clickByText(session, 'app-lang_switcher .lang_btn', 'UA', 'lang UA (locale switch)');
        // Locale change: refreshTexts() updates the placeholder and
        // recalculate() re-renders the rows with UA-resolved names; the
        // dropdown stays open because the query is still non-empty.
        await waitFor(
          session,
          `header search UA recalculation (${query})`,
          `(() => {
            const input = document.querySelector(${JSON.stringify(inputSelector)});
            const dropdown = document.querySelector('app-header_search .header_search_dropdown');
            if (!input || !dropdown) return false;
            if (input.placeholder !== ${JSON.stringify(
              pickCatalogTxt(catalogTxt.searchPlaceholder, 'UA')
            )}) return false;
            const names = Array.from(dropdown.querySelectorAll('app-header_search_result .search_result_name'))
              .map((el) => el.textContent.trim());
            const expected = ${JSON.stringify(expectedUaNames)};
            return names.length === expected.length && names.every((n) => expected.includes(n));
          })()`
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c7) Enter on the search input navigates to the SEARCH page showing ALL
  // matches (uncapped) and closes the dropdown instantly (qsi-keydown ->
  // onSearchKeydown -> setSearchQuery + close() + SHOW_PAGE(SEARCH)).
  it('header search Enter opens the search page with all matches and closes the dropdown', async () => {
    // The >7-match token recorded in the v3 Step 1 preflight. The expected
    // card count is computed from mockData with the same all-locale
    // name||description lowercase-includes rule as catalogService
    // (filterByQuery) — never hardcoded, so the test survives seed edits.
    const query = 'для';
    const expectedCount = PRODUCTS.filter((product) =>
      anyLocaleMatchesQuery(product, query)
    ).length;
    if (expectedCount <= 7) {
      throw new Error(
        `Seed no longer yields a >7-match token for "${query}" (found ${expectedCount})`
      );
    }
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_enter_page.png'),
      renderedSelector: 'app-search_page',
      navigateTo: async (session) => {
        const inputSelector = 'app-header_search input[type="text"]';
        await ensureEnglish(session);
        await setInputValue(session, inputSelector, query, `header search input (${query})`);
        await dispatchKey(session, inputSelector, 'keydown', 'Enter', 'header search Enter');
        await waitForPage(session, 'app-search_page', 'app-catalog_page');
        // The grid must show the FULL uncapped match count (qsi-for over
        // searchAllProducts); waitFor polls until the count lands.
        await waitFor(
          session,
          `search page cards (${query})`,
          `(() => document.querySelectorAll('app-search_page .search_page_grid app-product_card').length === ${expectedCount})()`
        );
        const cardCount = await evaluate(
          session,
          `(() => document.querySelectorAll('app-search_page .search_page_grid app-product_card').length)()`,
          'search page card count'
        );
        expect(cardCount).to.equal(expectedCount);
        expect(cardCount).to.be.greaterThan(7);
        // Enter closes the dropdown instantly; qsi-if removes it from the DOM.
        await waitFor(
          session,
          'header search dropdown closed (Enter)',
          dropdownHiddenPredicate
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c8) Regression (#21, Variant A getTxtValue guard): type -> clear ->
  // retype must reopen the dropdown with the second query's bound rows.
  // The Step 13b test only checks the grid after clearing; this one retypes
  // and asserts the reopened dropdown. Debounce is 200ms in
  // header_search.ts, so the retype waits 300ms before the explicit
  // row assertions (waitFor alone would also poll past the debounce).
  it('header search retype after clear reopens dropdown with correct rows and no errors', async () => {
    const firstQuery = findSearchQuery(PRODUCTS[0]);
    const firstNames = expectedSearchNames(firstQuery);
    let secondQuery: string | null = null;
    for (const seed of PRODUCTS) {
      const candidate = findSearchQuery(seed);
      if (
        candidate !== firstQuery &&
        JSON.stringify(expectedSearchNames(candidate)) !== JSON.stringify(firstNames)
      ) {
        secondQuery = candidate;
        break;
      }
    }
    if (!secondQuery) {
      throw new Error('mockData has no second distinct header search token');
    }
    const secondNames = expectedSearchNames(secondQuery);
    const inputSelector = 'app-header_search input[type="text"]';
    const rowNames = async (session: any, label: string): Promise<string[]> =>
      evaluate(
        session,
        `(() => {
          const dropdown = document.querySelector('app-header_search .header_search_dropdown');
          if (!dropdown || dropdown.querySelector('.header_search_no_results')) return [];
          return Array.from(dropdown.querySelectorAll('app-header_search_result .search_result_name'))
            .map((el) => el.textContent.trim());
        })()`,
        label
      );
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_search_type_clear_retype.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);

        // 1. Type a matching query: dropdown visible with its bound rows.
        await openSearchDropdown(session, firstQuery);
        expect(await rowNames(session, 'search result names (first query)')).to.deep.equal(
          firstNames
        );

        // 2. Clear: dropdown is removed from the DOM (qsi-if).
        await setInputValue(session, inputSelector, '', 'header search input (clear)');
        await dispatchKey(session, inputSelector, 'keyup', 'a', 'header search keyup (clear)');
        await waitFor(
          session,
          'header search dropdown hidden (clear before retype)',
          dropdownHiddenPredicate
        );

        // 3. Retype a different matching query and wait past the 200ms
        // debounce before asserting the reopened, correctly bound rows.
        await setInputValue(session, inputSelector, secondQuery, 'header search input (retype)');
        await dispatchKey(session, inputSelector, 'keyup', 'a', 'header search keyup (retype)');
        await sleep(300);
        await waitFor(
          session,
          `header search dropdown reopened (${secondQuery})`,
          dropdownRowsPredicate(secondNames)
        );
        expect(
          await evaluate(
            session,
            `(() => {
              const input = document.querySelector(${JSON.stringify(inputSelector)});
              const dropdown = document.querySelector('app-header_search .header_search_dropdown');
              return !!input && input.value === ${JSON.stringify(secondQuery)}
                && !!dropdown && !dropdown.querySelector('.header_search_no_results');
            })()`,
            'header search dropdown visible (retype)'
          )
        ).to.equal(true);
        expect(await rowNames(session, 'search result names (retype)')).to.deep.equal(secondNames);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
    expect(consoleErrors.some((entry) => entry.includes('HierarchyRequestError'))).to.equal(false);
  });

  // (b) Add-to-cart -> badge -> cart -> +/- quantity. The +/- assertions on
  // the displayed quantity, line total and footer total are the verdict on
  // the stale-qty question: they only pass if cart_item re-renders after
  // changeQuantity (a stale display fails here, by design).
  it('add-to-cart increments badge, badge opens cart, +/- update quantity and total', async () => {
    const product = PRODUCTS[0];
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_cart_qty.png'),
      renderedSelector: 'app-cart_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        expect(await getBadgeText(session)).to.equal('');

        await clickAddToCartFor(session, product.id);
        await waitForBadge(session, '1');
        expect(await getBadgeText(session)).to.equal('1');
        expect(
          await evaluate(
            session,
            `(() => {
              const icon = document.querySelector('app-cart_badge .cart_badge_icon');
              return !!icon && icon.textContent.includes('🛒');
            })()`,
            'cart badge icon'
          )
        ).to.equal(true);

        await clickBadge(session);
        await waitForPage(session, 'app-cart_page', 'app-catalog_page');
        await waitFor(
          session,
          'cart item populated',
          `(() => {
            const item = document.querySelector('app-cart_item');
            if (!item) return false;
            const name = item.querySelector('.cart-card_name');
            const qty = item.querySelector('.cart-card_qty');
            return !!name && name.textContent.trim() === ${JSON.stringify(pick(product.name, 'EN'))}
              && !!qty && qty.textContent.trim() === '1';
          })()`
        );
        let state = await getCartState(session);
        expect(state.items.length).to.equal(1);
        expect(state.items[0]).to.deep.equal({
          id: product.id,
          name: pick(product.name, 'EN'),
          price: `${product.price}₽`,
          qty: '1',
          lineTotal: `${product.price}₽`,
        });
        expect(state.footerTotal).to.equal(`${product.price}₽`);

        await clickCartQty(session, product.id, '+', 'increase quantity');
        await waitForBadge(session, '2');
        await waitFor(
          session,
          'quantity 2 displayed',
          `(() => {
            const item = document.querySelector('app-cart_item');
            if (!item) return false;
            const qty = item.querySelector('.cart-card_qty');
            const total = item.querySelector('.cart-card_total');
            return !!qty && qty.textContent.trim() === '2'
              && !!total && total.textContent.trim() === ${JSON.stringify(`${product.price * 2}₽`)};
          })()`
        );
        state = await getCartState(session);
        expect(state.items[0].qty).to.equal('2');
        expect(state.items[0].lineTotal).to.equal(`${product.price * 2}₽`);
        expect(state.footerTotal).to.equal(`${product.price * 2}₽`);

        await clickCartQty(session, product.id, '−', 'decrease quantity');
        await waitForBadge(session, '1');
        await waitFor(
          session,
          'quantity 1 displayed again',
          `(() => {
            const item = document.querySelector('app-cart_item');
            if (!item) return false;
            const qty = item.querySelector('.cart-card_qty');
            const total = item.querySelector('.cart-card_total');
            return !!qty && qty.textContent.trim() === '1'
              && !!total && total.textContent.trim() === ${JSON.stringify(`${product.price}₽`)};
          })()`
        );
        state = await getCartState(session);
        expect(state.items[0].qty).to.equal('1');
        expect(state.items[0].lineTotal).to.equal(`${product.price}₽`);
        expect(state.footerTotal).to.equal(`${product.price}₽`);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (c) Checkout empties the cart, shows the confirmation (order id +
  // total), and the new order appears on the Orders subpage. The Orders
  // nav only exists inside the logged-in panel, so this logs in with a
  // mock user (password "password1") via qsi-inject_to .value + click.
  it('checkout empties cart, confirms the order, and the order shows on Orders', async () => {
    const product = PRODUCTS[0];
    const user = USERS.find((candidate) => candidate.id === 'user1') ?? USERS[1];
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_checkout.png'),
      renderedSelector: 'app-orders_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        await clickAddToCartFor(session, product.id);
        await waitForBadge(session, '1');
        await clickBadge(session);
        await waitForPage(session, 'app-cart_page', 'app-catalog_page');
        await waitFor(
          session,
          'cart item populated before checkout',
          `(() => {
            const item = document.querySelector('app-cart_item');
            return !!item && !!item.querySelector('.cart-card_qty')
              && item.querySelector('.cart-card_qty').textContent.trim() === '1';
          })()`
        );

        await clickByText(session, '.cart_btn_checkout', 'Checkout', 'checkout button');
        await waitFor(session, 'checkout confirmation', `(() => !!document.querySelector('.cart_confirmation'))()`);
        const confirmation = await evaluate(
          session,
          `(() => {
            const block = document.querySelector('.cart_confirmation');
            if (!block) return null;
            const values = Array.from(block.querySelectorAll('.cart_total_value'))
              .map((el) => el.textContent.trim());
            return { text: block.textContent, orderId: values[0] || null, total: values[1] || null };
          })()`,
          'checkout confirmation'
        );
        if (!confirmation) throw new Error('Checkout confirmation unavailable');
        expect(confirmation.text).to.include('Order placed successfully!');
        expect(confirmation.orderId).to.match(/^order_\d+_\d+$/);
        expect(confirmation.total).to.equal(`${product.price}₽`);
        // Cart emptied and badge cleared; the empty message stays hidden
        // while the confirmation is shown.
        expect(await getBadgeText(session)).to.equal('');
        expect(
          await evaluate(
            session,
            `(() => document.querySelectorAll('app-cart_item').length === 0
              && !document.querySelector('.cart_footer')
              && !document.querySelector('.cart > .cart_empty'))()`,
            'cart emptied after checkout'
          )
        ).to.equal(true);

        await clickByText(session, '.app_nav_item', 'Account', 'header Account');
        await waitForPage(session, 'app-account_page', 'app-cart_page');
        await setInputValue(session, '#login_username', user.username, 'login username');
        await setInputValue(session, '#login_password', user.password, 'login password');
        await clickByText(session, 'app-account_page .btn_primary', 'Log In', 'login submit');
        await waitFor(
          session,
          'logged-in account panel',
          `(() => {
            const panel = document.querySelector('.account_user_panel');
            return !!panel && panel.textContent.includes(${JSON.stringify(user.username)});
          })()`
        );

        await clickByText(session, 'app-account_page .account-nav button', 'Orders', 'orders subpage');
        await waitForPage(session, 'app-orders_page');
        await waitFor(
          session,
          'new order on Orders subpage',
          `(() => {
            const list = document.querySelector('.orders_list');
            return !!list && list.textContent.includes(${JSON.stringify(confirmation.orderId)})
              && list.textContent.includes(${JSON.stringify(pick(product.name, 'EN'))});
          })()`
        );
        const ordersText = await evaluate(
          session,
          `(() => {
            const list = document.querySelector('.orders_list');
            return list ? list.textContent : null;
          })()`,
          'orders list text'
        );
        expect(ordersText).to.include(confirmation.orderId);
        expect(ordersText).to.include(`${pick(product.name, 'EN')} × 1`);
        expect(ordersText).to.include(`${product.price}₽`);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (d) Clicking a product card opens app-product_detail for that product.
  it('product card click opens product detail with that product name and price', async () => {
    const product = PRODUCTS[1];
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_product_detail.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        await clickCardFor(session, product.id);
        await waitForPage(session, 'app-product_detail', 'app-catalog_page');
        await waitFor(
          session,
          'product detail populated',
          `(() => {
            const detail = document.querySelector('.product_detail[data-id=' + ${JSON.stringify(product.id)} + ']');
            const name = detail && detail.querySelector('.product_detail_name');
            return !!name && name.textContent.trim() === ${JSON.stringify(pick(product.name, 'EN'))};
          })()`
        );
        const detail = await evaluate(
          session,
          `(() => {
            const detailEl = document.querySelector('.product_detail');
            return {
              id: detailEl ? detailEl.getAttribute('data-id') : null,
              name: document.querySelector('.product_detail_name').textContent.trim(),
              price: document.querySelector('.product_detail_price').textContent.trim(),
              desc: document.querySelector('.product_detail_desc').textContent.trim(),
            };
          })()`,
          'product detail state'
        );
        expect(detail.id).to.equal(product.id);
        expect(detail.name).to.equal(pick(product.name, 'EN'));
        expect(detail.price).to.equal(`${product.price}₽`);
        expect(detail.desc).to.equal(pick(product.description, 'EN'));

        await clickByText(session, '.product_detail_back', '← Back to catalog', 'product detail back');
        await waitForPage(session, 'app-catalog_page', 'app-product_detail');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // (e) Login is e2e-drivable: qsi-inject_to holds the live input element,
  // so setting .value via Runtime.evaluate and clicking Log In reaches
  // onLoginSubmit, which reads .value and checks the password. A wrong
  // password must surface the error and keep the form; the demo password
  // ("password1") must open the logged-in panel.
  it('login rejects a wrong password and accepts the demo credentials', async () => {
    const user = USERS.find((candidate) => candidate.id === 'user1') ?? USERS[1];
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_login.png'),
      renderedSelector: 'app-account_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        await clickByText(session, '.app_nav_item', 'Account', 'header Account');
        await waitForPage(session, 'app-account_page', 'app-catalog_page');
        await waitFor(
          session,
          'login form visible',
          `(() => !!document.querySelector('#login_username') && !!document.querySelector('#login_password'))()`
        );

        await setInputValue(session, '#login_username', user.username, 'login username (wrong password)');
        await setInputValue(session, '#login_password', 'wrong-password', 'login password (wrong)');
        await clickByText(session, 'app-account_page .btn_primary', 'Log In', 'login submit (wrong password)');
        await waitFor(
          session,
          'wrong-password error shown',
          `(() => {
            const status = document.querySelector('.account_status');
            return !!status && status.textContent.includes('Incorrect password');
          })()`
        );
        expect(await evaluate(session, `(() => !!document.querySelector('#login_username'))()`, 'login form still visible')).to.equal(true);
        expect(await evaluate(session, `(() => !document.querySelector('.account_user_panel'))()`, 'no logged-in panel after bad login')).to.equal(true);

        await setInputValue(session, '#login_username', user.username, 'login username (correct)');
        await setInputValue(session, '#login_password', user.password, 'login password (correct)');
        await clickByText(session, 'app-account_page .btn_primary', 'Log In', 'login submit (correct)');
        await waitFor(
          session,
          'logged-in account panel',
          `(() => {
            const panel = document.querySelector('.account_user_panel');
            return !!panel && panel.textContent.includes(${JSON.stringify(user.username)})
              && panel.textContent.includes(${JSON.stringify(user.email)});
          })()`
        );
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // --- Routing active UI: 5 main routes via QSI_ROUTE / card click --------
  // Each test is a separate smokePage so every state gets its own fresh,
  // distinct screenshot (smokePage captures once, at the end).
  it('active UI on CATALOG via QSI_ROUTE: Catalog nav only + breadcrumb + single h1', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_catalog.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('CATALOG', 'app-catalog_page')(session);
        await assertHeaderActive(session, 'CATALOG', 'CATALOG via QSI_ROUTE');
        await assertBreadcrumb(session, 'All Products', 'CATALOG');
        await assertSingleH1(session, 'All Products', 'CATALOG');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('active UI on CART via QSI_ROUTE: cart badge only, no nav active + breadcrumb + single h1', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_cart.png'),
      renderedSelector: 'app-cart_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('CART', 'app-cart_page')(session);
        await assertHeaderActive(session, 'CART', 'CART via QSI_ROUTE');
        await assertBreadcrumb(session, 'Shopping Cart', 'CART');
        await assertSingleH1(session, 'Shopping Cart', 'CART');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('active UI on ACCOUNT (logged out) via QSI_ROUTE: Account nav only, no breadcrumb, single h1', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_account_logged_out.png'),
      renderedSelector: 'app-account_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('ACCOUNT', 'app-account_page')(session);
        await assertHeaderActive(session, 'ACCOUNT', 'ACCOUNT via QSI_ROUTE');
        // Breadcrumb is qsi-if=isLoggedIn (Step 4): absent while logged out.
        await assertNoBreadcrumb(session, 'ACCOUNT logged out');
        await assertSingleH1(session, 'Account', 'ACCOUNT logged out');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('active UI on TIMERS via QSI_ROUTE: Timers nav only + breadcrumb + single h1', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_timers.png'),
      renderedSelector: 'app-timers_demo',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('TIMERS', 'app-timers_demo')(session);
        await assertHeaderActive(session, 'TIMERS', 'TIMERS via QSI_ROUTE');
        await assertBreadcrumb(session, 'Timers', 'TIMERS');
        await assertSingleH1(session, 'Timers', 'TIMERS');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('active UI on PRODUCT via card click: no header active + breadcrumb current is product name', async () => {
    const product = PRODUCTS[1];
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_product.png'),
      renderedSelector: 'app-product_detail',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await waitForPage(session, 'app-catalog_page');
        await clickCardFor(session, product.id);
        await waitForPage(session, 'app-product_detail', 'app-catalog_page');
        await assertHeaderActive(session, null, 'PRODUCT');
        await assertBreadcrumb(session, pick(product.name, 'EN'), 'PRODUCT');
        const crumb = await getBreadcrumbState(session);
        expect(crumb!.items).to.deep.equal(['Catalog', pick(product.name, 'EN')]);
        await assertSingleH1(session, pick(product.name, 'EN'), 'PRODUCT');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });


  // --- Routing active UI: header nav clicks (one fresh screenshot each) ---
  it('active UI after clicking header Account', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_click_account.png'),
      renderedSelector: 'app-account_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await clickByText(session, '.app_nav_item', 'Account', 'header Account (active UI)');
        await waitForPage(session, 'app-account_page', 'app-catalog_page');
        await assertHeaderActive(session, 'ACCOUNT', 'Account via click');
        await assertNoBreadcrumb(session, 'ACCOUNT via click, logged out');
        await assertSingleH1(session, 'Account', 'ACCOUNT via click');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('active UI after clicking header Timers', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_click_timers.png'),
      renderedSelector: 'app-timers_demo',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await clickByText(session, '.app_nav_item', 'Timers', 'header Timers (active UI)');
        await waitForPage(session, 'app-timers_demo', 'app-catalog_page');
        await assertHeaderActive(session, 'TIMERS', 'Timers via click');
        await assertBreadcrumb(session, 'Timers', 'TIMERS via click');
        await assertSingleH1(session, 'Timers', 'TIMERS via click');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('active UI after clicking header Catalog from Timers', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_click_catalog.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await clickByText(session, '.app_nav_item', 'Timers', 'header Timers (active UI)');
        await waitForPage(session, 'app-timers_demo', 'app-catalog_page');
        await assertHeaderActive(session, 'TIMERS', 'Timers before Catalog click');
        await clickByText(session, '.app_nav_item', 'Catalog', 'header Catalog (active UI)');
        await waitForPage(session, 'app-catalog_page', 'app-timers_demo');
        await assertHeaderActive(session, 'CATALOG', 'Catalog via click');
        await assertBreadcrumb(session, 'All Products', 'CATALOG via click');
        await assertSingleH1(session, 'All Products', 'CATALOG via click');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });


  // --- Routing active UI: account sub-pages (login + .account-nav clicks) --
  it('account tab exclusivity: default Profile on first entry + breadcrumb', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_account_profile.png'),
      renderedSelector: 'app-profile_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('ACCOUNT', 'app-account_page')(session);
        await loginAsDemoUser(session);
        await waitForPage(session, 'app-profile_page');
        await assertAccountTab(session, 'Profile', 'default Profile');
        await assertH1Includes(session, 'Profile', 'default Profile');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('account tab exclusivity: Orders via .account-nav click + breadcrumb', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_account_orders.png'),
      renderedSelector: 'app-orders_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('ACCOUNT', 'app-account_page')(session);
        await loginAsDemoUser(session);
        await clickByText(session, 'app-account_page .account-nav button', 'Orders', 'orders subpage (active UI)');
        await waitForPage(session, 'app-orders_page');
        await assertAccountTab(session, 'Orders', 'Orders via click');
        await assertH1Includes(session, 'Orders', 'Orders via click');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('account tab exclusivity: Settings via .account-nav click + breadcrumb', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_account_settings.png'),
      renderedSelector: 'app-settings_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('ACCOUNT', 'app-account_page')(session);
        await loginAsDemoUser(session);
        await clickByText(session, 'app-account_page .account-nav button', 'Settings', 'settings subpage (active UI)');
        await waitForPage(session, 'app-settings_page');
        await assertAccountTab(session, 'Settings', 'Settings via click');
        await assertH1Includes(session, 'Settings', 'Settings via click');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('account tab exclusivity: leaving and re-entering Account restores default Profile tab', async () => {
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_active_account_reentry_profile.png'),
      renderedSelector: 'app-profile_page',
      navigateTo: async (session) => {
        await ensureEnglish(session);
        await navigateToRoute('ACCOUNT', 'app-account_page')(session);
        await loginAsDemoUser(session);
        await clickByText(session, 'app-account_page .account-nav button', 'Orders', 'orders subpage (re-entry setup)');
        await waitForPage(session, 'app-orders_page');
        await assertAccountTab(session, 'Orders', 'Orders before leaving');
        await clickByText(session, '.app_nav_item', 'Timers', 'header Timers (leave Account)');
        await waitForPage(session, 'app-timers_demo', 'app-account_page');
        await clickByText(session, '.app_nav_item', 'Account', 'header Account (re-enter)');
        await waitForPage(session, 'app-account_page', 'app-timers_demo');
        await waitForPage(session, 'app-profile_page');
        await assertAccountTab(session, 'Profile', 're-entry default Profile');
        await assertHeaderActive(session, 'ACCOUNT', 're-entry ACCOUNT');
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  // --- Stock cap + add feedback (Task 9, Step 6) ---------------------------
  // Products are derived from the imported PRODUCTS seed (lowest stock /
  // first in-stock product) — never hardcoded ids or stock values. EN texts
  // are resolved through catalogTxt/cartTxt + pick(), as elsewhere.
  const lowestStockProduct = (): typeof PRODUCTS[number] => {
    const product = [...PRODUCTS].sort((a, b) => a.stock - b.stock)[0];
    if (!product || !(product.stock > 0)) {
      throw new Error('mockData has no in-stock product to test the stock cap');
    }
    return product;
  };

  it('add-to-cart is capped at stock: badge stops at lowest stock and an extra click is a no-op', async () => {
    const product = lowestStockProduct();
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_cart_stock_cap.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        expect(await getBadgeText(session)).to.equal('');
        for (let qty = 1; qty <= product.stock; qty++) {
          await clickAddToCartFor(session, product.id);
          await waitForBadge(session, String(qty));
          await waitForConfirmation(session, product, qty);
          await closeConfirmationViaContinue(session);
        }
        await waitForCardInCart(session, product.id, pickCatalogTxt(catalogTxt.inCart, 'EN'));
        expect(await getBadgeText(session)).to.equal(String(product.stock));
        await clickAddToCartFor(session, product.id);
        await sleep(100);
        expect(await getBadgeText(session)).to.equal(String(product.stock));
        expect(
          await evaluate(
            session,
            `(() => !document.querySelector('app-add_confirmation .add_confirmation'))()`,
            'no confirmation after capped add'
          )
        ).to.equal(true);
        expect(await getCardButtonState(session, product.id)).to.deep.equal({
          text: pickCatalogTxt(catalogTxt.inCart, 'EN'),
          inCart: true,
        });
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });

  it('cart stepper + is capped at stock: quantity and totals stay at stock', async () => {
    const product = lowestStockProduct();
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_cart_stepper_cap.png'),
      renderedSelector: 'app-cart_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        await clickAddToCartFor(session, product.id);
        await waitForBadge(session, '1');
        await waitForConfirmation(session, product, 1);
        await closeConfirmationViaContinue(session);
        await clickBadge(session);
        await waitForPage(session, 'app-cart_page', 'app-catalog_page');
        await waitFor(
          session,
          'cart item populated before stepper cap',
          `(() => {
            const item = document.querySelector('app-cart_item');
            return !!item && !!item.querySelector('.cart-card_qty')
              && item.querySelector('.cart-card_qty').textContent.trim() === '1';
          })()`
        );
        for (let qty = 2; qty <= product.stock; qty++) {
          await clickCartQty(session, product.id, '+', `increase quantity to ${qty}`);
          await waitForBadge(session, String(qty));
        }
        let state = await getCartState(session);
        expect(state.items.length).to.equal(1);
        expect(state.items[0].qty).to.equal(String(product.stock));
        expect(state.items[0].lineTotal).to.equal(`${product.price * product.stock}₽`);
        expect(state.footerTotal).to.equal(`${product.price * product.stock}₽`);
        await clickCartQty(session, product.id, '+', 'increase past stock (1)');
        await clickCartQty(session, product.id, '+', 'increase past stock (2)');
        await sleep(100);
        expect(await getBadgeText(session)).to.equal(String(product.stock));
        state = await getCartState(session);
        expect(state.items.length).to.equal(1);
        expect(state.items[0].qty).to.equal(String(product.stock));
        expect(state.items[0].lineTotal).to.equal(`${product.price * product.stock}₽`);
        expect(state.footerTotal).to.equal(`${product.price * product.stock}₽`);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });



  it('add shows badge, greyed in-cart card and confirmation; continue closes and checkout goes to cart', async () => {
    const product = PRODUCTS.find((candidate) => candidate.stock > 0 && !!candidate.image);
    if (!product) throw new Error('mockData has no in-stock product with an image');
    const { rendered, consoleErrors } = await smokePage({
      url,
      screenshotPath: path.join(screenshotDir, 'zoostore_click_add_confirmation.png'),
      renderedSelector: 'app-catalog_page',
      navigateTo: async (session) => {
        await waitForPage(session, 'app-catalog_page');
        await ensureEnglish(session);
        expect(await getBadgeText(session)).to.equal('');
        await clickAddToCartFor(session, product.id);
        await waitForBadge(session, '1');
        await waitForConfirmation(session, product, 1);
        await waitForCardInCart(session, product.id, pickCatalogTxt(catalogTxt.inCart, 'EN'));
        const confirmation = await getConfirmationState(session);
        expect(confirmation.id).to.equal(product.id);
        expect(confirmation.title).to.equal(pickCatalogTxt(catalogTxt.addedToCart, 'EN'));
        expect(confirmation.name).to.equal(pick(product.name, 'EN'));
        expect(confirmation.price).to.equal(`${product.price}₽`);
        expect(confirmation.qty).to.equal('1');
        expect(confirmation.total).to.equal(`${product.price}₽`);
        expect(confirmation.imgSrc).to.be.a('string').and.not.to.equal('');
        expect(confirmation.continueText).to.equal(pickCatalogTxt(cartTxt.continueShopping, 'EN'));
        expect(confirmation.checkoutText).to.equal(pickCatalogTxt(cartTxt.checkout, 'EN'));
        await closeConfirmationViaContinue(session);
        await waitForPage(session, 'app-catalog_page');
        expect(await getBadgeText(session)).to.equal('1');
        await clickAddToCartFor(session, product.id);
        await waitForBadge(session, '2');
        await waitForConfirmation(session, product, 2);
        await clickByText(
          session,
          'app-add_confirmation .add_confirmation_action_checkout',
          pickCatalogTxt(cartTxt.checkout, 'EN'),
          'add confirmation checkout'
        );
        await waitForPage(session, 'app-cart_page', 'app-catalog_page');
        const state = await getCartState(session);
        expect(state.items.length).to.equal(1);
        expect(state.items[0].id).to.equal(product.id);
        expect(state.items[0].qty).to.equal('2');
        expect(state.items[0].lineTotal).to.equal(`${product.price * 2}₽`);
        expect(state.footerTotal).to.equal(`${product.price * 2}₽`);
        // Return and add once more so smokePage's final screenshot shows
        // the confirmation open.
        await clickByText(session, '.app_nav_item', 'Catalog', 'header Catalog (return after confirmation checkout)');
        await waitForPage(session, 'app-catalog_page', 'app-cart_page');
        await clickAddToCartFor(session, product.id);
        await waitForBadge(session, '3');
        await waitForConfirmation(session, product, 3);
      },
    });
    expect(rendered).to.equal(true);
    expect(consoleErrors).to.deep.equal([]);
  });
});