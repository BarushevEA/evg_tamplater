import {Collector} from "evg_observable";
import {catalogFilter$} from "./catalogService";
import {cartItems$} from "./cartService";
import {currentUser$} from "./accountService";
import {ICartItem, IUser} from "../env/types";

/**
 * Demonstrates the pipes + Collector pattern for managing subscriptions
 * across multiple services. Each subscription is collected into a single
 * Collector so that all listeners can be cleaned up at once via
 * unsubscribeAll() when a page changes or the component unmounts.
 */
export class SubscriptionManager {
    private collector = new Collector();

    /**
     * Subscribe to catalog category filter changes.
     * Uses pipe().and() to accept all values (pass-through),
     * then forwards the category string to the callback.
     */
    subscribeToCatalog(onChange: (category: string) => void): void {
        const sub = catalogFilter$.pipe()
            .and(() => true)
            .subscribe((category) => {
                onChange(category);
            });
        this.collector.collect(sub);
    }

    /**
     * Subscribe to cart item changes.
     * Forwards the full cart items array to the callback.
     */
    subscribeToCart(onChange: (items: ICartItem[]) => void): void {
        const sub = cartItems$.pipe()
            .and(() => true)
            .subscribe((items) => {
                onChange(items);
            });
        this.collector.collect(sub);
    }

    /**
     * Subscribe to current user account changes.
     * Forwards the user object (or null on logout) to the callback.
     */
    subscribeToAccount(onChange: (user: IUser | null) => void): void {
        const sub = currentUser$.pipe()
            .and(() => true)
            .subscribe((user) => {
                onChange(user);
            });
        this.collector.collect(sub);
    }

    /**
     * Returns the number of active subscriptions managed by this collector.
     */
    getSubscriptionCount(): number {
        return this.collector.size();
    }

    /**
     * Clean up all subscriptions at once.
     * Call this on page change or component unmount to prevent memory leaks.
     */
    cleanup(): void {
        this.collector.unsubscribeAll();
    }

    /**
     * Permanently destroy the collector and release all resources.
     */
    destroy(): void {
        this.collector.destroy();
    }
}

export const SUBSCRIPTION_MANAGER = new SubscriptionManager();