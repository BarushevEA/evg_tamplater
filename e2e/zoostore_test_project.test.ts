import * as path from 'path';
import { expect } from 'chai';
import { smokePage } from './cdp';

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
      if (response && response.exceptionDetails) {
        const details = response.exceptionDetails;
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
});