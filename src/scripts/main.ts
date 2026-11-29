/** Ponto de entrada do cliente: cada módulo cuida de uma coisa e só liga o que existe na página. */
import { initReveal } from "./reveal.ts";
import { initHeader } from "./header.ts";
import { initBackToTop } from "./back-to-top.ts";
import { initHeroParallax } from "./hero.ts";

initHeader();
initHeroParallax();
initBackToTop();
initReveal();
