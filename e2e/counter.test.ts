import * as path from 'path';
import { expect } from 'chai';
import { smokePage } from './cdp';

describe('counter e2e (CDP)', () => {
  const url =
    'file://' +
    path.join(__dirname, '..', 'builds', 'counter', 'index.html');
  const screenshotPath = path.join(
    __dirname,
    '..',
    'tmp',
    'e2e-screenshots',
    'counter.png'
  );

  it('page renders app-counter with content', async () => {
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-counter',
    });
    expect(rendered).to.equal(true);
  });

  it('has zero console errors', async () => {
    const { consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-counter',
    });
    expect(consoleErrors).to.deep.equal([]);
  });
});