import { spawn, ChildProcess } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

export interface SmokePageOptions {
  url: string;
  screenshotPath: string;
  renderedSelector?: string;
  /** Optional: navigate to a different page/route before capturing the screenshot. */
  navigateTo?: (session: CdpSession) => Promise<void>;
}

export interface SmokePageResult {
  consoleErrors: string[];
  rendered: boolean;
}

const CHROME_PATH =
  process.env.CHROME_PATH ||
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const OVERALL_TIMEOUT_MS = 40000;
const DEVTOOLS_TIMEOUT_MS = 10000;
const SETTLE_DELAY_MS = 700;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timeout after ${ms}ms: ${label}`)),
      ms
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function getDevToolsWsUrl(chromeProcess: ChildProcess): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Timeout waiting for DevTools WS URL from Chrome stderr'));
      }
    }, DEVTOOLS_TIMEOUT_MS);

    chromeProcess.stderr?.on('data', (chunk: Buffer) => {
      const match = chunk
        .toString()
        .match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/[^\s]+)/);
      if (match && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    chromeProcess.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
    chromeProcess.on('exit', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Chrome exited before DevTools URL (code ${code})`));
      }
    });
  });
}
interface CdpResponse {
  id?: number;
  method?: string;
  params?: any;
  result?: any;
}

class CdpSession {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<number, (response: CdpResponse) => void>();
  private handlers = new Map<string, Array<(params: any) => void>>();

  constructor(ws: WebSocket) {
    this.ws = ws;
    this.ws.onmessage = (event: MessageEvent) => {
      let msg: CdpResponse;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (msg.id !== undefined && this.pending.has(msg.id)) {
        const resolvePending = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (resolvePending) resolvePending(msg);
      } else if (msg.method) {
        const list = this.handlers.get(msg.method);
        if (list) {
          for (const handler of list) {
            handler(msg.params || {});
          }
        }
      }
    };
  }

  send(method: string, params: Record<string, any> = {}): Promise<any> {
    const id = this.nextId++;
    return new Promise((resolve) => {
      this.pending.set(id, resolve);
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method: string, handler: (params: any) => void): void {
    const list = this.handlers.get(method) || [];
    list.push(handler);
    this.handlers.set(method, list);
  }

  close(): void {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.close();
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function smokePage(options: SmokePageOptions): Promise<SmokePageResult> {
  return withTimeout(runSmokePage(options), OVERALL_TIMEOUT_MS, 'smokePage');
}

async function runSmokePage(options: SmokePageOptions): Promise<SmokePageResult> {
  fs.mkdirSync(path.dirname(options.screenshotPath), { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qusi-e2e-'));
  const proc = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);

  let ws: WebSocket | null = null;
  try {
    const browserWsUrl = await getDevToolsWsUrl(proc);
    const hostMatch = browserWsUrl.match(/ws:\/\/([^/]+)\//);
    if (!hostMatch) {
      throw new Error(`Cannot extract host from DevTools URL: ${browserWsUrl}`);
    }
    const listUrl = `http://${hostMatch[1]}/json/list`;

    let target: any = null;
    const deadline = Date.now() + DEVTOOLS_TIMEOUT_MS;
    while (!target) {
      if (Date.now() > deadline) {
        throw new Error('Timeout waiting for a page target in /json/list');
      }
      try {
        const resp = await fetch(listUrl);
        const targets = (await resp.json()) as any[];
        target = targets.find(
          (t) => t && t.type === 'page' && t.webSocketDebuggerUrl
        );
      } catch {
        // transient fetch error — retry on next poll tick
      }
      if (!target) await sleep(300);
    }

    ws = new WebSocket(target.webSocketDebuggerUrl as string);
    await withTimeout(
      new Promise<void>((resolve, reject) => {
        const socket = ws;
        socket.addEventListener('open', () => resolve());
        socket.addEventListener('error', () =>
          reject(new Error('WebSocket error while connecting to page target'))
        );
      }),
      DEVTOOLS_TIMEOUT_MS,
      'websocket open'
    );

    const session = new CdpSession(ws);
    const consoleErrors: string[] = [];

    const loadFired = new Promise<void>((resolve) => {
      session.on('Page.loadEventFired', () => resolve());
    });

    await session.send('Page.enable');
    await session.send('Runtime.enable');
    await session.send('Log.enable');

    session.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const text = (params.args || [])
          .map((arg: any) =>
            arg.value !== undefined ? String(arg.value) : arg.description || ''
          )
          .join(' ');
        consoleErrors.push(text);
      }
    });

    session.on('Runtime.exceptionThrown', (params) => {
      const details = params.exceptionDetails || {};
      let text = details.text || 'Uncaught exception';
      if (details.exception && details.exception.description) {
        text += ` ${details.exception.description}`;
      }
      consoleErrors.push(text);
    });

    session.on('Log.entryAdded', (params) => {
      const entry = params.entry || {};
      if (entry.level === 'error') {
        consoleErrors.push(entry.text || '');
      }
    });

    await session.send('Page.navigate', { url: options.url });

    try {
      await withTimeout(loadFired, 15000, 'load event');
    } catch {
      // page may have loaded before Page.enable — continue anyway
    }
    await sleep(SETTLE_DELAY_MS);

    // Optional: navigate to a different page/route before capturing the screenshot.
    if (options.navigateTo) {
      await options.navigateTo(session);
      await sleep(SETTLE_DELAY_MS);
    }

    let rendered = true;
    if (options.renderedSelector) {
      const expression = `(() => { const el = document.querySelector(${JSON.stringify(
        options.renderedSelector
      )}); return !!el && el.innerHTML.trim().length > 0; })()`;
      const evalResult = await session.send('Runtime.evaluate', {
        expression,
        returnByValue: true,
      });
      const remoteObject = evalResult && evalResult.result ? evalResult.result.result : null;
      rendered = !!(remoteObject && remoteObject.value === true);
    }

    const screenshot = await session.send('Page.captureScreenshot', {
      format: 'png',
    });
    if (!screenshot || !screenshot.result || typeof screenshot.result.data !== 'string') {
      throw new Error('Page.captureScreenshot failed: ' + JSON.stringify(screenshot));
    }
    fs.writeFileSync(
      options.screenshotPath,
      Buffer.from(screenshot.result.data, 'base64')
    );

    return { consoleErrors, rendered };
  } finally {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
    proc.kill('SIGKILL');
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  }
}