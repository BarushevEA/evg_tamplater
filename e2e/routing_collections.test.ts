import * as path from 'path';
import { expect } from 'chai';
import { smokePage } from './cdp';

describe('routing_collections e2e (CDP)', () => {
  const url =
    'file://' +
    path.join(__dirname, '..', 'builds', 'routing_collections', 'index.html');
  const screenshotPath = path.join(
    __dirname,
    '..',
    'tmp',
    'e2e-screenshots',
    'routing_collections.png'
  );

  it('page renders app-routing-collections with content', async () => {
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-routing-collections',
    });
    expect(rendered).to.equal(true);
  });

  it('has zero console errors', async () => {
    const { consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-routing-collections',
    });
    expect(consoleErrors).to.deep.equal([]);
  });
});