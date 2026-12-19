import * as path from 'path';
import { expect } from 'chai';
import { smokePage } from './cdp';

describe('home_organizer e2e (CDP)', () => {
  const url =
    'file://' +
    path.join(__dirname, '..', 'builds', 'home_organizer', 'index.html');
  const screenshotPath = path.join(
    __dirname,
    '..',
    'tmp',
    'e2e-screenshots',
    'home_organizer.png'
  );

  it('page renders app-home-organizer with content', async () => {
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-home-organizer',
    });
    expect(rendered).to.equal(true);
  });

  it('has zero console errors', async () => {
    const { consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-home-organizer',
    });
    expect(consoleErrors).to.deep.equal([]);
  });
});