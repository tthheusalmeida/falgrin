/**
 * Relógio único de quadros: um só `requestAnimationFrame` para tudo que precisa rodar a cada quadro (falcão, fundo,
 * interações). Para sozinho quando ninguém o usa e entrega o intervalo real entre quadros.
 */
type Tick = () => void;

const listeners = new Set<Tick>();
let frameId = 0;
let lastTime = 0;
let ratio = 1;

const loop = (time: number): void => {
  frameId = requestAnimationFrame(loop);
  ratio = lastTime ? Math.min((time - lastTime) / (1000 / 60), 6) : 1; // 1 = um quadro de 60 Hz
  lastTime = time;
  for (const listener of Array.from(listeners)) listener();
};

export const ticker = {
  add(listener: Tick): void {
    listeners.add(listener);
    if (!frameId) frameId = requestAnimationFrame(loop);
  },
  remove(listener: Tick): void {
    listeners.delete(listener);
    if (listeners.size === 0 && frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      lastTime = 0;
    }
  },
  /** Quantos quadros de 60 Hz se passaram desde o último (1 = no ritmo; 2 = 30 fps). */
  deltaRatio: (): number => ratio,
};
