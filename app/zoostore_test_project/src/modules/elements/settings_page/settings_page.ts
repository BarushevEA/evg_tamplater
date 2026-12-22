import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {GMeter} from "qusi/libs/TickGenerator";
import {EState} from "qusi/libs/TickGenerator/Env";
import {Observable} from "evg_observable";

/**
 * Legacy qsi-handle demonstration (spec #10)
 * NOTE: This is a legacy pattern kept for compatibility demo purposes only.
 * New code should use modern event binding patterns.
 */
export class Settings_page implements OnInit, OnCreate, OnDestroy {
    name: string;

    // Plain display properties for template binding (fix C1: Observables don't auto-unwrap in {{}})
    fpsDisplay: number = 0;
    renderTimeDisplay: number = 0;
    monitoringEnabled: boolean = false;

    // Performance monitoring observables (internal state)
    private fpsValue: Observable<number>;
    private renderTime: Observable<number>;

    // GMeter instance for performance tracking
    private meter: GMeter;
    private frameCount: number = 0;
    private lastFrameTime: number = Date.now();
    private animationFrameId: number | null = null;

    // Fix C3: Store original detectChanges for proper cleanup
    private originalDetectChanges: (() => void) | null = null;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.fpsValue = new Observable<number>(0);
        this.renderTime = new Observable<number>(0);
        this.meter = new GMeter();

        // Subscribe to observables and update plain display properties (fix C1)
        this.fpsValue.subscribe(fps => {
            this.fpsDisplay = fps;
        });

        this.renderTime.subscribe(time => {
            this.renderTimeDisplay = time;
        });
    }

    onCreate(): void {
        // Start FPS monitoring when component is created
        this.startPerformanceMonitoring();
    }

    onInit(): void {
        console.log("Settings_page initialized with performance monitoring");
    }

    onDestroy(): void {
        // Clean up GMeter and animation frame on destroy
        this.stopPerformanceMonitoring();
        if (this.meter && !this.meter.isDestroyed()) {
            this.meter.destroy();
        }
    }

    /**
     * Legacy element handlers (spec #10 - demo only)
     * These demonstrate the qsi-handle attribute pattern from optimized_project.
     * NOTE: This is a legacy pattern kept for compatibility demo purposes only.
     */
    handleElement(element: HTMLElement): void {
        console.log("Legacy handler called for element:", element.textContent);
        element.style.backgroundColor = "#e3f2fd";
        element.style.padding = "8px";
        element.style.margin = "4px 0";
        element.style.borderRadius = "4px";
    }

    handleElementExtra(element: HTMLElement): void {
        console.log("Legacy extra handler called for element:", element.textContent);
        element.style.backgroundColor = "#f3e5f5";
        element.style.padding = "8px";
        element.style.margin = "4px 0";
        element.style.borderRadius = "4px";
        element.style.fontWeight = "bold";
    }

    /**
     * Toggle performance monitoring on/off
     */
    toggleMetrics(): void {
        this.monitoringEnabled = !this.monitoringEnabled;
        
        if (this.monitoringEnabled) {
            this.startPerformanceMonitoring();
        } else {
            this.stopPerformanceMonitoring();
        }
        
        this.root.detectChanges();
    }

    /**
     * Start FPS and render time monitoring using GMeter
     */
    private startPerformanceMonitoring(): void {
        if (!this.meter || this.meter.isDestroyed()) return;

        // Fix M1/M2: Use EState enum instead of string literal
        if (this.meter.state !== EState.STARTED) {
            this.meter.start();
        }

        // Fix C2: Delete existing decoration before re-decorating to avoid duplicate error
        if (this.meter.getMetrics("detectChanges")) {
            this.meter.deleteFunc("detectChanges");
        }

        // Fix C3: Store original detectChanges for proper cleanup
        this.originalDetectChanges = this.root.detectChanges.bind(this.root);
        const decoratedDetectChanges = this.meter.decorate("detectChanges", this.originalDetectChanges);
        
        // Replace root's detectChanges with decorated version + timing wrapper
        this.root.detectChanges = () => {
            const startTime = Date.now();
            decoratedDetectChanges();
            const endTime = Date.now();
            this.renderTime.next(endTime - startTime);
        };

        // Start animation frame loop for FPS calculation
        this.trackFrameRate();
    }

    /**
     * Stop performance monitoring and clean up
     */
    private stopPerformanceMonitoring(): void {
        // Fix C3: Restore original detectChanges function
        if (this.originalDetectChanges) {
            this.root.detectChanges = this.originalDetectChanges;
            this.originalDetectChanges = null;
        }

        // Fix C2: Clean up GMeter decoration
        if (this.meter && !this.meter.isDestroyed() && this.meter.getMetrics("detectChanges")) {
            this.meter.deleteFunc("detectChanges");
        }

        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        if (this.meter && !this.meter.isDestroyed()) {
            this.meter.stop();
        }

        this.fpsValue.next(0);
        this.renderTime.next(0);
    }

    /**
     * Track frame rate using requestAnimationFrame
     */
    private trackFrameRate(): void {
        const currentTime = Date.now();
        const delta = currentTime - this.lastFrameTime;
        
        this.frameCount++;
        
        // Update FPS every second
        if (delta >= 1000) {
            const fps = Math.round((this.frameCount * 1000) / delta);
            this.fpsValue.next(fps);
            this.frameCount = 0;
            this.lastFrameTime = currentTime;
        }

        // Continue tracking if monitoring is enabled
        if (this.monitoringEnabled) {
            this.animationFrameId = requestAnimationFrame(() => this.trackFrameRate());
        }
    }
}