/** Ponto de entrada do cliente: cada módulo cuida de uma coisa e só liga o que existe na página. */
import { initReveal } from "./reveal.ts";
import { initHeader } from "./header.ts";
import { initBackToTop } from "./back-to-top.ts";
import { initHeroParallax } from "./hero.ts";
import { initFlightPath } from "./flight-path.ts";
import { initMediaTabs } from "./media-tabs.ts";
import { initContactForm } from "./contact-form.ts";

initContactForm();
initMediaTabs();
initFlightPath();
initHeader();
initHeroParallax();
initBackToTop();
initReveal();

// experimento: falcão 3D e efeitos com GSAP (carrega depois, sem atrasar a página)
void import("./experience.ts").then((module) => module.initExperience());
