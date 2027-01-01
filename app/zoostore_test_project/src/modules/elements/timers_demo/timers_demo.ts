import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {GInterval, GTimeout, GAnimationFrame, Measure, getDefaultMeasureMeter} from "qusi/libs/TickGenerator";
import type {IMeter} from "qusi/libs/TickGenerator/Types";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {timersTxt} from "../../env/Languages";

export const TIMERS_DEMO_COMPUTE_TOTAL_MEASUREMENT = "TimersDemoService.computeTotal";

class TimersDemoService {
    @Measure(TIMERS_DEMO_COMPUTE_TOTAL_MEASUREMENT)
    computeTotal(items: number[]): number {
        let sum = 0;
        for (let i = 0; i < items.length; i++) {
            sum += items[i];
        }
        return sum;
    }
}

export const TIMERS_DEMO_SERVICE = new TimersDemoService();

export class Timers_demo implements OnInit, OnCreate, OnDestroy {
    name: string;

    // Localized text
    txtPageTitle: string = "";
    txtSessionTimer: string = "";
    txtToastTitle: string = "";
    txtAnimationTitle: string = "";
    txtMeterTitle: string = "";
    txtStartBtn: string = "";
    txtStopBtn: string = "";
    txtSecondsLabel: string = "";
    txtFramesLabel: string = "";
    txtShowToastBtn: string = "";
    txtMeterCalls: string = "";
    txtMeterTime: string = "";

    // GInterval state
    sessionSeconds: number = 0;
    intervalRunning: boolean = false;
    private sessionInterval: GInterval;

    // GTimeout state
    toastVisible: boolean = false;
    toastMessage: string = "";
    private toastTimeout: GTimeout;
    private toastHideTimeout: GTimeout;

    // GAnimationFrame state
    fps: number = 0;
    animationRunning: boolean = false;
    private animFrame: GAnimationFrame;
    private windowFrames: number = 0;
    private fpsInterval: GInterval;

    // GMeter state
    meterCalls: number = 0;
    meterTime: string = "";
    private meter: IMeter = getDefaultMeasureMeter();

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.sessionInterval = new GInterval();
        this.toastTimeout = new GTimeout();
        this.toastHideTimeout = new GTimeout();
        this.animFrame = new GAnimationFrame();
        this.fpsInterval = new GInterval();
    }

    onCreate(): void {
        this.meter.start();
        this.sessionInterval.setInterval(1000);
        this.sessionInterval.subscribeOnProcess(() => {
            this.sessionSeconds++;
            this.root.detectChanges();
        });

        this.toastTimeout.setTimeout(2000);
        this.toastHideTimeout.setTimeout(3000);
        this.toastHideTimeout.subscribeOnProcess(() => {
            this.toastVisible = false;
            this.root.detectChanges();
        });

        this.toastTimeout.subscribeOnProcess(() => {
            this.toastVisible = true;
            this.toastMessage = LOCALIZATION_SERVICE.getText(timersTxt.toastMessage);
            this.root.detectChanges();
            this.toastHideTimeout.start();
        });

        this.animFrame.set30fps();
        this.animFrame.subscribeOnProcess(() => {
            this.windowFrames++;
        });

        this.fpsInterval.setInterval(1000);
        this.fpsInterval.subscribeOnProcess(() => {
            this.fps = this.windowFrames;
            this.windowFrames = 0;
            this.root.detectChanges();
        });

        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                this.root.detectChanges();
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
    }

    refreshTexts(): void {
        this.txtPageTitle = LOCALIZATION_SERVICE.getText(timersTxt.pageTitle);
        this.txtSessionTimer = LOCALIZATION_SERVICE.getText(timersTxt.sessionTimer);
        this.txtToastTitle = LOCALIZATION_SERVICE.getText(timersTxt.toastTitle);
        this.txtAnimationTitle = LOCALIZATION_SERVICE.getText(timersTxt.animationTitle);
        this.txtMeterTitle = LOCALIZATION_SERVICE.getText(timersTxt.meterTitle);
        this.txtStartBtn = LOCALIZATION_SERVICE.getText(timersTxt.startBtn);
        this.txtStopBtn = LOCALIZATION_SERVICE.getText(timersTxt.stopBtn);
        this.txtSecondsLabel = LOCALIZATION_SERVICE.getText(timersTxt.secondsLabel);
        this.txtFramesLabel = LOCALIZATION_SERVICE.getText(timersTxt.framesLabel);
        this.txtShowToastBtn = LOCALIZATION_SERVICE.getText(timersTxt.showToastBtn);
        this.txtMeterCalls = LOCALIZATION_SERVICE.getText(timersTxt.meterCalls);
        this.txtMeterTime = LOCALIZATION_SERVICE.getText(timersTxt.meterTime);
        if (this.toastVisible) {
            this.toastMessage = LOCALIZATION_SERVICE.getText(timersTxt.toastMessage);
        }
    }

    onDestroy(): void {
        this.sessionInterval.destroy();
        this.toastTimeout.destroy();
        this.toastHideTimeout.destroy();
        this.animFrame.destroy();
        this.fpsInterval.stop();
        this.fpsInterval.destroy();
        this.meter.stop();
        this.intervalRunning = false;
        this.animationRunning = false;
        this.windowFrames = 0;
        this.fps = 0;
        this.meterCalls = 0;
        this.meterTime = "";
    }

    startSession(): void {
        if (!this.intervalRunning) {
            this.sessionSeconds = 0;
            this.sessionInterval.start();
            this.intervalRunning = true;
        }
    }

    stopSession(): void {
        if (this.intervalRunning) {
            this.sessionInterval.stop();
            this.intervalRunning = false;
        }
    }

    showToast(): void {
        this.toastTimeout.start();
    }

    startAnimation(): void {
        if (!this.animationRunning) {
            this.windowFrames = 0;
            this.fps = 0;
            this.animFrame.start();
            this.fpsInterval.start();
            this.animationRunning = true;
        }
    }

    stopAnimation(): void {
        if (this.animationRunning) {
            this.animFrame.stop();
            this.fpsInterval.stop();
            this.windowFrames = 0;
            this.fps = 0;
            this.animationRunning = false;
        }
    }

    runMeteredMethod(): void {
        const items = [1, 2, 3, 4, 5];
        TIMERS_DEMO_SERVICE.computeTotal(items);
        const metrics = this.meter.getMetrics(TIMERS_DEMO_COMPUTE_TOTAL_MEASUREMENT);
        if (metrics && metrics.countOfUses !== undefined) {
            this.meterCalls = metrics.countOfUses;
            this.meterTime = metrics.timePerCall.toFixed(2) + " ms";
        } else {
            this.meterCalls = 0;
            this.meterTime = "";
        }
        this.root.detectChanges();
    }
}