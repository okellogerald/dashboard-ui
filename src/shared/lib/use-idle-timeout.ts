"use client";

import * as React from "react";

/**
 * Duration of inactivity (in milliseconds) before the timeout callback fires.
 * Set to 15 minutes (15 * 60,000 ms = 900,000 ms).
 */
const IDLE_TIMEOUT_MS = 15 * 60_000;

/**
 * Minimum interval (in milliseconds) between timer resets.
 *
 * Without throttling, every single mousemove/keydown/scroll event would clear
 * and recreate the timeout — potentially hundreds of times per second during
 * normal use. This 30-second throttle ensures we reset the timer at most once
 * every 30 seconds, which is frequent enough to be accurate (worst case the
 * user gets an extra ~30 seconds) while avoiding unnecessary work.
 */
const THROTTLE_MS = 30_000;

/**
 * Hook that detects user inactivity and fires a callback after a fixed idle
 * period. Used to auto-logout users who leave the dashboard unattended.
 *
 * How it works:
 * 1. On mount, a 15-minute `setTimeout` is started.
 * 2. User interactions (mouse, keyboard, touch, scroll) reset that timer.
 * 3. Resets are throttled to once per 30 seconds to limit overhead.
 * 4. If no interaction occurs within 15 minutes, `onTimeout` is called.
 * 5. On unmount, the timer and all event listeners are cleaned up.
 *
 * @param onTimeout - Callback invoked once after the idle period elapses.
 *   Typically used to log the user out and redirect to the login page.
 *   This should be a stable reference (wrap in `useCallback`) to avoid
 *   unnecessary effect re-runs.
 */
export function useIdleTimeout(onTimeout: () => void) {
  /**
   * Ref that always points to the latest `onTimeout` callback.
   *
   * We use a ref rather than adding `onTimeout` to the effect's dependency
   * array because we want the effect (which sets up event listeners) to run
   * only once on mount. If we depended on `onTimeout` directly, the effect
   * would tear down and re-register all listeners every time the callback
   * identity changes — resetting the idle timer in the process.
   */
  const onTimeoutRef = React.useRef(onTimeout);

  // Keep the ref in sync with the latest callback. This must be in an effect
  // (not during render) because React 19 forbids writing to refs at render time.
  React.useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  // Main effect: sets up the idle timer and user-activity listeners.
  // Runs once on mount (empty dependency array) and cleans up on unmount.
  React.useEffect(() => {
    // Start the initial idle countdown. If no user activity occurs within
    // IDLE_TIMEOUT_MS, the timeout callback fires.
    let timerId = window.setTimeout(() => {
      onTimeoutRef.current();
    }, IDLE_TIMEOUT_MS);

    // Tracks when the timer was last reset, used for throttling.
    let lastReset = Date.now();

    /**
     * Called on every monitored user interaction. Clears the current timeout
     * and starts a fresh one — but only if at least THROTTLE_MS has elapsed
     * since the last reset, to avoid excessive timer churn.
     */
    function resetTimer() {
      const now = Date.now();

      // Throttle: skip this reset if we reset too recently.
      if (now - lastReset < THROTTLE_MS) {
        return;
      }

      lastReset = now;
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        onTimeoutRef.current();
      }, IDLE_TIMEOUT_MS);
    }

    // User-activity events that indicate the user is still present.
    // - mousemove: mouse movement anywhere in the window
    // - keydown: any key press (typing, shortcuts, etc.)
    // - mousedown: mouse clicks (covers cases where mouse doesn't move)
    // - touchstart: touch interactions on mobile/tablet devices
    // - scroll: scrolling through page content
    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "keydown",
      "mousedown",
      "touchstart",
      "scroll",
    ];

    // Register all activity listeners. `passive: true` tells the browser
    // these handlers will never call `preventDefault()`, allowing the browser
    // to optimize scroll/touch performance.
    for (const event of events) {
      window.addEventListener(event, resetTimer, { passive: true });
    }

    // Cleanup: cancel the pending timeout and remove all event listeners
    // when the component unmounts or the effect re-runs.
    return () => {
      window.clearTimeout(timerId);

      for (const event of events) {
        window.removeEventListener(event, resetTimer);
      }
    };
  }, []);
}
