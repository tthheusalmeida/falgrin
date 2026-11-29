/** Cabeçalho: estado compacto ao rolar, menu móvel acessível e realce do item da seção atual. */
const SCROLLED_AFTER_PX = 24;

export function initHeader(): void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header) return;

  const toggle = header.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const nav = header.querySelector<HTMLElement>("[data-nav]");

  const syncScrolled = () => header.toggleAttribute("data-scrolled", window.scrollY > SCROLLED_AFTER_PX);
  syncScrolled();
  window.addEventListener("scroll", syncScrolled, { passive: true });

  if (toggle && nav) setupMobileMenu(header, toggle, nav);
  setupScrollSpy(header);
}

function setupMobileMenu(header: HTMLElement, toggle: HTMLButtonElement, nav: HTMLElement): void {
  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    header.toggleAttribute("data-menu-open", open);
    document.documentElement.toggleAttribute("data-scroll-locked", open);
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  // volta ao layout de desktop: fecha o menu para não travar a rolagem
  window.matchMedia("(min-width: 64rem)").addEventListener("change", (event) => event.matches && setOpen(false));
}

/** Marca com `aria-current` o link da seção que está sob o cabeçalho (só na home). */
function setupScrollSpy(header: HTMLElement): void {
  const links = Array.from(header.querySelectorAll<HTMLAnchorElement>("[data-section-link]"));
  if (links.length === 0 || !("IntersectionObserver" in window)) return;

  const byId = new Map<string, HTMLAnchorElement>();
  for (const link of links) {
    const id = link.dataset.sectionLink;
    if (id && document.getElementById(id)) byId.set(id, link);
  }
  if (byId.size === 0) return;

  // observa todas as seções: ao entrar numa que não está no menu, o realce é limpo (não fica "preso" na anterior)
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const [id, link] of byId) {
          if (id === entry.target.id) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        }
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document.querySelectorAll("main > section[id]").forEach((section) => observer.observe(section));
}
