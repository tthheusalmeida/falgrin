/** No celular o botão de WhatsApp sai da frente enquanto o formulário de contato está na tela (ali já há o canal e ele cobriria os campos). */
export function initFab(): void {
  const fab = document.querySelector<HTMLElement>("[data-whatsapp-fab]");
  const contact = document.getElementById("contato");
  if (!fab || !contact || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([entry]) => fab.toggleAttribute("data-away", entry.isIntersecting), { threshold: 0.15 }).observe(contact);
}
