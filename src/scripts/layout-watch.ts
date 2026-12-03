/**
 * Avisa quando a página se reorganiza (redimensionar, fontes, imagens, o falcão ligando a Metodologia fixa), para quem
 * guarda medidas em cache as refazer. Agrupa os avisos num único quadro; nunca mede nada a cada rolagem.
 */
const listeners = new Set<() => void>();
let queued = false;
let started = false;

const notify = (): void => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    listeners.forEach((listener) => listener());
  });
};

function start(): void {
  if (started) return;
  started = true;
  window.addEventListener("resize", notify);
  window.addEventListener("load", notify);
  void document.fonts?.ready.then(notify);
  if ("ResizeObserver" in window) new ResizeObserver(notify).observe(document.documentElement);
}

/** Registra `listener` para cada reorganização; devolve como cancelar. */
export function onLayout(listener: () => void): () => void {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}
