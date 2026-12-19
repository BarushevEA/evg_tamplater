import * as path from 'path';
import { expect } from 'chai';
import { smokePage } from './cdp';

describe('todo_demo e2e (CDP)', () => {
  const url =
    'file://' +
    path.join(__dirname, '..', 'builds', 'todo_demo', 'index.html');
  const screenshotPath = path.join(
    __dirname,
    '..',
    'tmp',
    'e2e-screenshots',
    'todo_demo.png'
  );

  it('page renders app-todo-demo with content', async () => {
    const { rendered } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-todo-demo',
    });
    expect(rendered).to.equal(true);
  });

  it('has zero console errors', async () => {
    const { consoleErrors } = await smokePage({
      url,
      screenshotPath,
      renderedSelector: 'app-todo-demo',
    });
    expect(consoleErrors).to.deep.equal([]);
  });
});