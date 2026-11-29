/** Cálculo do botão "voltar ao topo": quando aparece, quanto do anel está preenchido e quando completa. */
export const SHOW_AFTER_PX = 480;
export const COMPLETE_AT = 0.93;

export interface ScrollState {
  /** 0 a 1: quanto da página já foi percorrido. */
  progress: number;
  visible: boolean;
  complete: boolean;
}

export function computeScrollState(scrollY: number, scrollHeight: number, viewportHeight: number): ScrollState {
  const scrollable = scrollHeight - viewportHeight;
  const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
  return { progress, visible: scrollY > SHOW_AFTER_PX, complete: progress > COMPLETE_AT };
}
