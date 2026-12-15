import {expect} from 'chai';
import {
    GInterval,
    GTimeout,
    GAnimationFrame,
    GIntervalOrdered,
    Measure,
    getDefaultMeasureMeter,
} from '../libs/TickGenerator';
import {EState, ERROR} from '../libs/TickGenerator/Env';

type Callback = (...args: any[]) => void;

/**
 * Ручные fake timers: подменяет глобальные setInterval/setTimeout/
 * requestAnimationFrame/performance.now на управляемые из теста.
 * Оригинал восстанавливается в restore().
 */
class FakeClock {
    now = 0;

    private intervals = new Map<number, Callback>();
    private timeouts = new Map<number, Callback>();
    private frames = new Map<number, Callback>();
    private nextId = 1;
    private saved: Record<string, PropertyDescriptor | undefined> = {};
    private installed = false;

    install(): void {
        if (this.installed) return;
        this.installed = true;

        const names = [
            'setInterval', 'clearInterval',
            'setTimeout', 'clearTimeout',
            'requestAnimationFrame', 'cancelAnimationFrame',
            'performance',
        ];
        for (const name of names) {
            this.saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
        }

        const g = globalThis as any;
        g.setInterval = (fn: Callback) => {
            const id = this.nextId++;
            this.intervals.set(id, fn);
            return id;
        };
        g.clearInterval = (id: number) => {
            this.intervals.delete(id);
        };
        g.setTimeout = (fn: Callback) => {
            const id = this.nextId++;
            this.timeouts.set(id, fn);
            return id;
        };
        g.clearTimeout = (id: number) => {
            this.timeouts.delete(id);
        };
        g.requestAnimationFrame = (fn: Callback) => {
            const id = this.nextId++;
            this.frames.set(id, fn);
            return id;
        };
        g.cancelAnimationFrame = (id: number) => {
            this.frames.delete(id);
        };
        Object.defineProperty(globalThis, 'performance', {
            value: {now: () => this.now},
            configurable: true,
            writable: true,
        });
    }

    restore(): void {
        if (!this.installed) return;
        for (const name of Object.keys(this.saved)) {
            const descriptor = this.saved[name];
            delete (globalThis as any)[name];
            if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        }
        this.intervals.clear();
        this.timeouts.clear();
        this.frames.clear();
        this.installed = false;
    }

    fireInterval(times = 1): void {
        for (let i = 0; i < times; i++) {
            for (const fn of Array.from(this.intervals.values())) fn();
        }
    }

    fireTimeout(): void {
        const callbacks = Array.from(this.timeouts.values());
        this.timeouts.clear();
        for (const fn of callbacks) fn();
    }

    fireFrame(timestamp: number): void {
        const callbacks = Array.from(this.frames.values());
        this.frames.clear();
        for (const fn of callbacks) fn(timestamp);
    }

    get pendingIntervals(): number {
        return this.intervals.size;
    }

    get pendingTimeouts(): number {
        return this.timeouts.size;
    }

    get pendingFrames(): number {
        return this.frames.size;
    }
}

describe('TickGenerator', () => {
    let clock: FakeClock;

    beforeEach(() => {
        clock = new FakeClock();
        clock.install();
    });

    afterEach(() => {
        clock.restore();
    });

    describe('GInterval', () => {
        it('emits PROCESS on every interval tick', () => {
            const generator = new GInterval();
            let ticks = 0;
            generator.subscribeOnProcess(() => ticks++);

            expect(generator.setInterval(100).isApplied).to.equal(true);
            expect(generator.start().isApplied).to.equal(true);
            expect(generator.state).to.equal(EState.STARTED);

            clock.fireInterval(3);
            expect(ticks).to.equal(3);
        });

        it('stop() clears the timer and halts ticks', () => {
            const generator = new GInterval();
            let ticks = 0;
            generator.subscribeOnProcess(() => ticks++);
            generator.setInterval(100);
            generator.start();
            clock.fireInterval();
            expect(ticks).to.equal(1);

            expect(generator.stop().isApplied).to.equal(true);
            expect(clock.pendingIntervals).to.equal(0);
            expect(generator.state).to.equal(EState.STOPPED);

            clock.fireInterval();
            expect(ticks).to.equal(1);
        });

        it('rejects a second setInterval while running', () => {
            const generator = new GInterval();
            generator.setInterval(100);
            generator.start();

            const status = generator.setInterval(200);
            expect(status.isApplied).to.equal(false);
            expect(status.state).to.equal(EState.STARTED);
        });

        it('rejects a negative delay', () => {
            const generator = new GInterval();
            const status = generator.setInterval(-1);
            expect(status.isApplied).to.equal(false);
            expect(status.state).to.equal(ERROR.NEGATIVE_DELAY);
        });
    });

    describe('GTimeout', () => {
        it('fires once: PROCESS then STOPPED', () => {
            const generator = new GTimeout();
            const states: EState[] = [];
            generator.subscribeOnState(state => states.push(state));

            generator.setTimeout(50);
            generator.start();
            clock.fireTimeout();

            expect(states).to.deep.equal([EState.INIT, EState.STARTED, EState.PROCESS, EState.STOPPED]);
        });

        it('cancel before firing prevents the callback', () => {
            const generator = new GTimeout();
            let ticks = 0;
            generator.subscribeOnProcess(() => ticks++);
            generator.setTimeout(50);
            generator.start();

            expect(generator.stop().isApplied).to.equal(true);
            expect(clock.pendingTimeouts).to.equal(0);

            clock.fireTimeout();
            expect(ticks).to.equal(0);
        });

        it('rejects a negative delay', () => {
            const generator = new GTimeout();
            const status = generator.setTimeout(-10);
            expect(status.isApplied).to.equal(false);
            expect(status.state).to.equal(ERROR.NEGATIVE_DELAY);
        });
    });

    describe('GAnimationFrame', () => {
        it('validates fps value', () => {
            const generator = new GAnimationFrame();
            expect(generator.setFPS(0).isApplied).to.equal(false);
            expect(generator.setFPS(0).state).to.equal(ERROR.NEGATIVE_DELAY);
            expect(generator.set30fps().isApplied).to.equal(true);
        });

        it('emits PROCESS when the frame interval has elapsed', () => {
            const generator = new GAnimationFrame();
            generator.setFPS(10); // frameInterval = 100 ms
            let ticks = 0;
            generator.subscribeOnProcess(() => ticks++);

            generator.start();
            expect(clock.pendingFrames).to.equal(1);

            clock.fireFrame(1000); // clock.now = 0 → elapsed 1000 ≥ 100
            expect(ticks).to.equal(1);
            expect(clock.pendingFrames).to.equal(1); // следующий кадр уже запланирован
        });

        it('stopProcess cancels the scheduled frame', () => {
            const generator = new GAnimationFrame();
            generator.start();
            expect(generator.stop().isApplied).to.equal(true);
            expect(clock.pendingFrames).to.equal(0);
            expect(generator.state).to.equal(EState.STOPPED);

            const fresh = new GAnimationFrame();
            expect(fresh.stop().isApplied).to.equal(false);
        });
    });

    describe('Measure decorator', () => {
        it('decorated sync method returns the original result', () => {
            class Calculator {
                @Measure('calc.add')
                add(a: number, b: number): number {
                    return a + b;
                }
            }

            const calculator = new Calculator();
            expect(calculator.add(2, 3)).to.equal(5);
        });

        it('decorated method usage is tracked by the meter', () => {
            class Worker {
                @Measure('worker.run')
                run(): string {
                    return 'ok';
                }
            }

            new Worker().run();

            const metrics = getDefaultMeasureMeter().getMetrics('worker.run');
            expect(metrics.countOfUses).to.equal(1);
        });
    });

    describe('GIntervalOrdered (smoke)', () => {
        it('starts and emits PROCESS ticks', () => {
            const generator = new GIntervalOrdered();
            let ticks = 0;
            generator.subscribeOnProcess(() => ticks++);

            generator.setInterval(100);
            generator.start();
            clock.fireInterval(2);

            expect(ticks).to.equal(2);
        });
    });
});