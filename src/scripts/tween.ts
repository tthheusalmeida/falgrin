/** Tween mínimo sobre o relógio de quadros (ticker.ts): tempo em segundos, curva de lib/ease.ts. */
import { EASE, clamp01, type Ease } from "../lib/ease.ts";
import { ticker } from "./ticker.ts";

export interface Tween {
  kill(): void;
  done: Promise<void>;
}

export function tween(options: { duration: number; delay?: number; ease?: Ease; onUpdate: (progress: number) => void }): Tween {
  const ease = options.ease ?? EASE.none;
  const start = performance.now() + (options.delay ?? 0) * 1000;
  let resolve: () => void = () => undefined;
  const done = new Promise<void>((finish) => (resolve = finish));
  let alive = true;
  const step = (): void => {
    const now = performance.now();
    if (now < start) return;
    const progress = clamp01((now - start) / (options.duration * 1000));
    options.onUpdate(ease(progress));
    if (progress >= 1) end();
  };
  const end = (): void => {
    if (!alive) return;
    alive = false;
    ticker.remove(step);
    resolve();
  };
  ticker.add(step);
  return { kill: end, done };
}

/** Anima de `from` para `to`. */
export function tweenValue(from: number, to: number, options: { duration: number; delay?: number; ease?: Ease; onUpdate: (value: number) => void }): Tween {
  return tween({ ...options, onUpdate: (p) => options.onUpdate(from + (to - from) * p) });
}
