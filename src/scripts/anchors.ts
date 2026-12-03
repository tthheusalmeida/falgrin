import { idFromHash } from "../lib/anchors.ts";

/** Ao ir para um serviço pelo menu (ou por link), abre a linha e recentra nela, pois abrir/fechar outras muda a altura. */
export function initAnchors(): void {
  const open = () => {
    const id = idFromHash(location.hash);
    const target = id ? document.getElementById(id) : null;
    if (!(target instanceof HTMLDetailsElement)) return;
    target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  };
  open();
  window.addEventListener("hashchange", open);
}
