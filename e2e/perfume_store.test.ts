import * as path from 'path';
import { expect } from 'chai';
import { smokePage } from './cdp';

describe('perfume_store e2e (CDP)', () => {
  const url =
    'file://' +
    path.join(__dirname, '..', 'builds', 'perfume_store', 'index.html');
  const screenshotPath = path.join(
    __dirname,
    '..',
    'tmp',
    'e2e-screenshots',
    'perfume_store.png'
  );

  it('page renders app-perfume-store with content', async () => {
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-perfume-store',
    });
    expect(rendered).to.equal(true);
  });

  it('has zero console errors', async () => {
    const { consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-perfume-store',
    });
    expect(consoleErrors).to.deep.equal([]);
  });
});