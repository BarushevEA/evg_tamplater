import {OnCreate, OnDestroy, OnInit, RootBehavior} from "../../../../../../libs/env/types";
import {GAnimationFrame, getDefaultMeasureMeter, Measure} from "../../../../../../libs/TickGenerator";
import {IMeter} from "../../../../../../libs/TickGenerator/Types";
import {EState} from "../../../../../../libs/TickGenerator/Env";
import {ISubscriptionLike} from "evg_observable";

export class Main implements OnInit, OnCreate, OnDestroy {
    name!: string;
    fpsCounter!: number;
    fpsTxt!: string;
    animationFrame!: GAnimationFrame;
    private innerTicks = 0;
    private fpsTimer: ReturnType<typeof setInterval> | null = null;
    private processSubscriber: ISubscriptionLike | undefined;
    meter!: IMeter;
    isStop!: boolean;
    animationState: any;
    chosenFps!: number;
    runningSting = "-----------[TEST-FPS-PROCESSING]-----------";
    strArr: string[] = this.runningSting.split("");

    metricName!: string;
    metricSeconds!: string;
    metricSecondsMin!: string;
    metricSecondsMax!: string;
    metricSecondsAvg!: string;
    metricMinutes!: string;
    metricMinutesMin!: string;
    metricMinutesMax!: string;
    metricMinutesAvg!: string;
    metricHours!: string;
    metricHoursMin!: string;
    metricHoursMax!: string;
    metricHoursAvg!: string;

    constructor(readonly root: RootBehavior) {
        this.init(root);
    }

    @Measure()
    onCreate(): void {
    }

    // @Tracker()
    @Measure()
    onInit(): void {
        this.fpsTxt = this.getFpsTxt();

        this.animationFrame.setDefault();
        this.animationFrame.subscribeOnState((state) => this.showText(state));

        this.animationFrame.start();
        this.startFpsCounting();
    }

    @Measure()
    onDestroy(): void {
        this.animationFrame.stop();
        this.stopFpsCounting();
    }

    @Measure()
    set60Fps(): void {
        this.animationFrame.set60fps();
        this.chosenFps = 60;
    }

    @Measure()
    set30Fps(): void {
        this.animationFrame.setFPS(30);
        this.chosenFps = 30;
    }

    @Measure()
    start(): void {
        this.animationFrame.start();
        this.startFpsCounting();
        this.meter.start();
    }

    @Measure()
    stop(): void {
        this.animationFrame.stop();
        this.stopFpsCounting();
        this.meter.stop();
        this.showFps(0);
        console.log(this.meter.getAll());
    }

    @Measure()
    setCustomFps(evt: Event): void {
        this.chosenFps = +(<any>evt.target).value;
        if (typeof this.chosenFps === "number") {
            this.animationFrame.setFPS(this.chosenFps);
        }
    }

    @Measure()
    private init(root: RootBehavior) {
        this.name = root.tagName;
        this.fpsCounter = 0;
        this.fpsTxt = "";
        this.animationFrame = new GAnimationFrame();
        this.meter = getDefaultMeasureMeter();
        this.isStop = true;
        this.animationState = "";
        this.chosenFps = 60;
        this.addMetrics();
    }

    // Counts animation frames per 1-second period and reports the rate as FPS,
    // replicating the semantics of the removed TickCounter class.
    private startFpsCounting(): void {
        this.stopFpsCounting();

        this.processSubscriber = this.animationFrame.subscribeOnProcess(() => {
            this.innerTicks++;
        });

        this.fpsTimer = setInterval(() => {
            const fps = this.innerTicks;
            this.innerTicks = 0;
            this.showFps(fps);
            this.showMetrics();
        }, 1000);
    }

    private stopFpsCounting(): void {
        if (this.fpsTimer) {
            clearInterval(this.fpsTimer);
            this.fpsTimer = null;
        }
        this.processSubscriber?.unsubscribe();
        this.processSubscriber = undefined;
        this.innerTicks = 0;
    }

    private addMetrics() {
        // this.onInit = this.meter.decorate("this.onInit", this.onInit.bind(this));
        // this.start = this.meter.decorate("this.start", this.start.bind(this));
        // this.stop = this.meter.decorate("this.stop", this.stop.bind(this));
        // this.getFpsTxt = this.meter.decorate("this.getFpsTxt", this.getFpsTxt.bind(this));
        // this.showText = this.meter.decorate("this.showText", this.showText.bind(this));
        // this.showFps = this.meter.decorate("this.showFps", this.showFps.bind(this));
        this.meter.start();

        this.metricName = "SHOW TEXT";
        this.metricSeconds = "0";
        this.metricSecondsMin = "0";
        this.metricSecondsMax = "0";
        this.metricSecondsAvg = "0";
        this.metricMinutes = "0";
        this.metricMinutesMin = "0";
        this.metricMinutesMax = "0";
        this.metricMinutesAvg = "0";
        this.metricHours = "0";
        this.metricHoursMin = "0";
        this.metricHoursMax = "0";
        this.metricHoursAvg = "0";
    }

    @Measure()
    private getFpsTxt(): string {
        return `${this.fpsCounter} fps`;
    }

    @Measure("SHOW TEXT")
    private showText(state: EState) {
        this.animationState = state;

        const str = this.strArr.shift();
        this.strArr.push(str!);

        this.runningSting = this.strArr.join("");
        this.root.detectChanges();
    }

    @Measure()
    private showFps(fps: number) {
        this.fpsCounter = fps;
        this.fpsTxt = this.getFpsTxt();
        this.isStop = !this.fpsCounter;
        this.root.detectChanges();
    }

    @Measure()
    private showMetrics() {
        const metrics = this.meter.getMetrics(this.metricName);

        this.metricSeconds = "" + metrics.countOfUsesPerSecond;
        this.metricSecondsMin = "" + metrics.countOfUsesPerSecondMin;
        this.metricSecondsMax = "" + metrics.countOfUsesPerSecondMax;
        this.metricSecondsAvg = "" + metrics.countOfUsesPerSecondAvg;
        this.metricMinutes = "" + metrics.countOfUsesPerMinute;
        this.metricMinutesMin = "" + metrics.countOfUsesPerMinuteMin;
        this.metricMinutesMax = "" + metrics.countOfUsesPerMinuteMax;
        this.metricMinutesAvg = "" + metrics.countOfUsesPerMinuteAvg;
        this.metricHours = "" + metrics.countOfUsesPerHour;
        this.metricHoursMin = "" + metrics.countOfUsesPerHourMin;
        this.metricHoursMax = "" + metrics.countOfUsesPerHourMax;
        this.metricHoursAvg = "" + metrics.countOfUsesPerHourAvg;
        this.root.detectChanges();
    }
}
