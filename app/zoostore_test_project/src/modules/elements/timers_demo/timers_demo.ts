import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {GInterval, GTimeout, GAnimationFrame, Measure, getDefaultMeasureMeter} from "qusi/libs/TickGenerator";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {timersTxt} from "../../env/Languages";

class TimersDemoService {
    @Measure("TimersDemoService.computeTotal")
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
    frameCount: number = 0;
    animationRunning: boolean = false;
    private animFrame: GAnimationFrame;

    // GMeter state
    meterCalls: number = 0;
    meterTime: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.sessionInterval = new GInterval();
        this.toastTimeout = new GTimeout();
        this.toastHideTimeout = new GTimeout();
        this.animFrame = new GAnimationFrame();
    }

    onCreate(): void {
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
            this.frameCount++;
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
            this.frameCount = 0;
            this.animFrame.start();
            this.animationRunning = true;
        }
    }

    stopAnimation(): void {
        if (this.animationRunning) {
            this.animFrame.stop();
            this.animationRunning = false;
        }
    }

    runMeteredMethod(): void {
        const items = [1, 2, 3, 4, 5];
        TIMERS_DEMO_SERVICE.computeTotal(items);
        const meter = getDefaultMeasureMeter();
        const metrics = meter.getMetrics("TimersDemoService.computeTotal");
        if (metrics) {
            this.meterCalls = metrics.countOfUses;
            this.meterTime = metrics.timePerCall.toFixed(2) + " ms";
        }
        this.root.detectChanges();
    }
}