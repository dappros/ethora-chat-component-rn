import { useEffect, useRef } from 'react';

/**
 * Tiny command bus used only by the scripted demo (`autoplay.ts`). Screens
 * subscribe and react to the same state changes a tap would cause; with
 * no emitter running it is inert.
 */
export interface DemoCommand {
  type: string;
  payload?: any;
}

const listeners = new Set<(c: DemoCommand) => void>();

export const demoBus = {
  emit(type: string, payload?: any) {
    listeners.forEach((l) => l({ type, payload }));
  },
  on(fn: (c: DemoCommand) => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export function useDemoCommand(handler: (c: DemoCommand) => void) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => demoBus.on((c) => ref.current(c)), []);
}
