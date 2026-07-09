"use client";

import { useSyncExternalStore } from "react";

type DialogState<Params> = {
  /** Changes for each invocation so hosts can remount stateful flow content. */
  key: number;
  open: boolean;
  /** Retained while closing so the content stays put through the exit animation. */
  params: Params | undefined;
};

type ShowDialog<Params, Result> = [Params] extends [undefined]
  ? (params?: Params) => Promise<Result | null>
  : (params: Params) => Promise<Result | null>;

/**
 * Provider-free imperative dialog/sheet controller.
 *
 * Each call creates an independent single-instance controller: module-level
 * state + a subscription, so a flow can be opened from anywhere without a React
 * context. A flow calls `show(params)` from its `use-*` hook and awaits the
 * result; its host (mounted once in the app layout) renders the actual
 * dialog/sheet from the current params.
 *
 *   const dialog = createImperativeDialog<Payout, { action: "repeat" }>();
 *   // hook:  () => ({ start: dialog.show })
 *   // host:  const { open, params } = dialog.useState(); ...render...
 *
 * A controller is single-flight. Showing it again dismisses the previous
 * invocation with `null`. `update(params)` changes an active dialog's internal
 * mode without replacing its pending promise.
 */
export function createImperativeDialog<Params = undefined, Result = void>() {
  let state: DialogState<Params> = { key: 0, open: false, params: undefined };
  let resolvePending: ((result: Result | null) => void) | null = null;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const getSnapshot = () => state;
  const getServerSnapshot = () => CLOSED as DialogState<Params>;

  const show = ((params?: Params) => {
    resolvePending?.(null);

    const promise = new Promise<Result | null>((resolve) => {
      resolvePending = resolve;
    });
    state = { key: state.key + 1, open: true, params };
    emit();
    return promise;
  }) as ShowDialog<Params, Result>;

  const update = (params: Params) => {
    if (!state.open) return;
    state = { key: state.key, open: true, params };
    emit();
  };

  const complete = (result: Result) => settle(result);
  const dismiss = () => settle(null);

  const useState = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return { show, update, complete, dismiss, useState };

  function settle(result: Result | null) {
    if (!state.open && !resolvePending) return;

    state = { key: state.key, open: false, params: state.params };
    const resolve = resolvePending;
    resolvePending = null;
    emit();
    resolve?.(result);
  }
}

const CLOSED: DialogState<never> = { key: 0, open: false, params: undefined };
