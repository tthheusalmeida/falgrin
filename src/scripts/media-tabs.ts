/**
 * Molduras de produto: abas acessíveis (setas, Home e End) e clipes de vídeo.
 * O vídeo só é baixado e tocado quando a aba está visível; com "reduzir movimento" ele nunca toca sozinho;
 * o botão de pausa/reprodução vale sempre (WCAG 2.2.2).
 */
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initMediaTabs(): void {
  document.querySelectorAll<HTMLElement>("[data-media]").forEach(setupFrame);
}

function setupFrame(frame: HTMLElement): void {
  const tabs = Array.from(frame.querySelectorAll<HTMLButtonElement>("[data-tab]"));
  const panels = Array.from(frame.querySelectorAll<HTMLElement>("[data-panel]"));
  let inView = false;
  let userPaused = reducedMotion();

  const activePanel = () => panels.find((panel) => !panel.hidden) ?? panels[0];

  const syncVideos = () => {
    for (const panel of panels) {
      const video = panel.querySelector<HTMLVideoElement>("[data-video]");
      const toggle = panel.querySelector<HTMLButtonElement>("[data-video-toggle]");
      if (!video) continue;
      const shouldPlay = panel === activePanel() && inView && !userPaused;
      if (shouldPlay) {
        if (!video.getAttribute("src")) video.src = video.dataset.src ?? "";
        video.play().then(() => video.classList.add("is-playing")).catch(() => video.classList.remove("is-playing"));
      } else {
        video.pause();
      }
      if (toggle) {
        toggle.toggleAttribute("data-paused", userPaused);
        toggle.setAttribute("aria-label", userPaused ? "Reproduzir vídeo" : "Pausar vídeo");
      }
    }
  };

  const select = (index: number, focus = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    panels.forEach((panel, i) => (panel.hidden = i !== index));
    if (focus) tabs[index].focus();
    syncVideos();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const target =
        event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
        : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
        : event.key === "Home" ? 0
        : event.key === "End" ? last
        : -1;
      if (target >= 0) {
        event.preventDefault();
        select(target, true);
      }
    });
  });

  frame.querySelectorAll<HTMLButtonElement>("[data-video-toggle]").forEach((toggle) =>
    toggle.addEventListener("click", () => {
      userPaused = !userPaused;
      syncVideos();
    }),
  );

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncVideos();
      },
      { threshold: 0.45 },
    ).observe(frame);
  }
  syncVideos();
}
