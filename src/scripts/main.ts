/** Ponto de entrada do cliente: cada módulo cuida de uma coisa e só liga o que existe na página. */
import { initReveal } from "./reveal.ts";
import { initText } from "./text.ts";
import { initHeader } from "./header.ts";
import { initBackToTop } from "./back-to-top.ts";
import { initHeroParallax } from "./hero.ts";
import { initFlightPath } from "./flight-path.ts";
import { initMediaTabs } from "./media-tabs.ts";
import { initSelects } from "./select.ts";
import { initContactForm } from "./contact-form.ts";
import { initAnchors } from "./anchors.ts";
import { initFab } from "./fab.ts";

initSelects();
initContactForm();
initMediaTabs();
initFlightPath();
initHeader();
initAnchors();
initFab();
initHeroParallax();
initBackToTop();
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) initText();
initReveal();

// falcão 3D e abertura (GSAP e Three.js carregam depois, sem atrasar a página)
void import("./experience.ts").then((module) => module.initExperience());
