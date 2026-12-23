import { execFileSync } from 'child_process';
import * as path from 'path';

const DEMOS = [
  'counter',
  'todo_demo',
  'perfume_store',
  'home_organizer',
  'routing_collections',
  'zoostore_test_project',
];

const repoRoot = path.join(__dirname, '..');
const nodeBinDir = path.dirname(process.execPath);

for (const demo of DEMOS) {
  console.log('[buildDemos] building ' + demo + '...');
  execFileSync('npm', ['run', 'build:' + demo], {
    cwd: path.join(repoRoot, 'app', demo),
    env: { ...process.env, PATH: nodeBinDir + ':' + process.env.PATH },
    stdio: 'inherit',
  });
}

console.log('[buildDemos] all demos built');